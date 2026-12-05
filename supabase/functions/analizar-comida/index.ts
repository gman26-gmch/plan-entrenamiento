import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { encodeBase64 } from "jsr:@std/encoding/base64";

// Analiza las fotos de una comida (1 a 4) con Gemini (nivel gratuito de Google AI Studio)
// y guarda descripción, proteína y calorías aproximadas en la tabla meals.
// Todas las fotos de un registro son de UNA misma comida: p. ej. la tabla nutricional
// de un envase y la porción que se comió. Gemini las analiza juntas sin contar doble.
// Usa el token del propio usuario: solo puede analizar sus comidas (RLS).
// Si un modelo está saturado (503/429/500), reintenta y prueba con otros modelos.
// Si el usuario dejó una corrección (user_note), el análisis la respeta.

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) => {
  if (status >= 400) console.error("analizar-comida", status, JSON.stringify(body));
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function buildPrompt(note: string | null, n: number) {
  const fotos = n > 1
    ? `Te paso ${n} fotos de UNA SOLA comida (un mismo momento). Pueden ser distintos ángulos o partes del plato, o la tabla nutricional / etiqueta de un producto envasado junto con la porción que se comió. Analízalas juntas: no cuentes dos veces lo que aparece en más de una foto. Si hay una tabla nutricional, úsala para calcular la proteína y las calorías según la porción que se ve.`
    : `Analiza la foto de esta comida. Si es la tabla nutricional o etiqueta de un producto, usa esos datos para una porción.`;
  return `Eres nutricionista deportivo en Lima, Perú. ${fotos} Puede ser comida peruana casera o de la calle, o un producto envasado.
${note ? `IMPORTANTE: la persona aclaró lo siguiente sobre lo que comió. Respétalo por encima de lo que parezca en la foto: "${note.replace(/"/g, "'")}"\n` : ""}Responde SOLO con JSON con estas claves:
- "descripcion": qué comió y porciones aproximadas, en español, máximo 25 palabras.
- "proteina_g": proteína aproximada en gramos (número entero).
- "kcal": calorías aproximadas (número entero).
- "frito": true si es fritura (broaster, frituras, papas fritas, etc.), si no false.
- "comentario": un consejo corto (máximo 20 palabras) para alguien que quiere bajar grasa abdominal y ganar músculo con ~130-160 g de proteína al día.
Si ninguna foto muestra comida ni una etiqueta de alimento, usa "descripcion": "No parece comida" y números en 0.`;
}

const MODELS = ["gemini-flash-latest", "gemini-2.5-flash", "gemini-flash-lite-latest", "gemini-2.5-flash-lite", "gemini-2.0-flash"];

type Img = { b64: string; mime: string };

async function askGemini(key: string, imgs: Img[], prompt: string) {
  const extra = Deno.env.get("GEMINI_MODEL");
  const models = [...new Set([extra, ...MODELS].filter(Boolean) as string[])];
  const errors: string[] = [];
  const parts = [{ text: prompt }, ...imgs.map((i) => ({ inline_data: { mime_type: i.mime, data: i.b64 } }))];
  for (let round = 0; round < 2; round++) {
    for (const model of models) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("") || "{}";
          return { model, result: JSON.parse(text.replace(/^```json|```$/g, "").trim()) };
        }
        const body = (await res.text()).slice(0, 200);
        errors.push(`${model}: ${res.status}`);
        console.error(`Gemini ${model}: ${res.status} ${body}`);
        if (res.status === 401 || res.status === 403) throw new Error("La clave de Gemini no es válida o no tiene permiso");
      } catch (e) {
        if (String(e).includes("clave de Gemini")) throw e;
        errors.push(`${model}: ${String((e as Error).message || e).slice(0, 80)}`);
      }
    }
    await sleep(2500);
  }
  throw new Error(`Gemini está saturado ahora mismo. Intenta en unos minutos. (${errors.slice(-3).join("; ")})`);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const key = (Deno.env.get("GEMINI_API_KEY") || "").trim();
    if (!key) return json({ error: "Falta la clave GEMINI_API_KEY en Supabase (Edge Functions → Secrets)" }, 500);
    const { meal_id } = await req.json();
    if (!meal_id) return json({ error: "Falta meal_id" }, 400);

    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization")! } },
    });
    const { data: meal, error } = await sb.from("meals").select("*").eq("id", meal_id).maybeSingle();
    if (error || !meal) return json({ error: "No encontré esa comida" + (error ? `: ${error.message}` : "") }, 404);
    const paths: string[] = (meal.photo_paths?.length ? meal.photo_paths : [meal.photo_path]).filter(Boolean).slice(0, 4);
    if (!paths.length) return json({ error: "Esa comida no tiene foto" }, 400);

    const imgs: Img[] = [];
    for (const p of paths) {
      const { data: blob, error: e2 } = await sb.storage.from("media").download(p);
      if (e2 || !blob) return json({ error: "No pude abrir la foto" + (e2 ? `: ${e2.message}` : "") }, 500);
      imgs.push({ b64: encodeBase64(new Uint8Array(await blob.arrayBuffer())), mime: blob.type || "image/jpeg" });
    }

    // Nota del usuario: la corrección (user_note) o la nota escrita al guardar (description antes del análisis)
    const firstNote = meal.description && !meal.notes ? meal.description : null;
    const note = meal.user_note || firstNote;
    const { model, result } = await askGemini(key, imgs, buildPrompt(note, imgs.length));
    const update = {
      user_note: note,
      description: `${result.descripcion ?? ""}`.slice(0, 300),
      protein_g_est: Number.isFinite(+result.proteina_g) ? Math.round(+result.proteina_g) : null,
      kcal_est: Number.isFinite(+result.kcal) ? Math.round(+result.kcal) : null,
      notes: `${result.frito ? "Fritura. " : ""}${result.comentario ?? ""} (análisis automático: ${model})`.slice(0, 500),
    };
    const { error: e3 } = await sb.from("meals").update(update).eq("id", meal_id);
    if (e3) return json({ error: e3.message }, 500);
    return json({ ok: true, ...update });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 503);
  }
});
