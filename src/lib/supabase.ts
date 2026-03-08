import { createClient, SupabaseClient } from "@supabase/supabase-js";

let _supabase: SupabaseClient | null = null;

function getSupabase(): SupabaseClient {
    if (!_supabase) {
        const url = process.env.SUPABASE_URL;
        const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
        if (!url || !key) {
            throw new Error(
                "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set"
            );
        }
        _supabase = createClient(url, key);
    }
    return _supabase;
}

export async function uploadImageToStorage(
    imageData: string,
    fileName: string
): Promise<string> {
    let buffer: Buffer;
    let contentType: string;

    if (imageData.startsWith("data:")) {
        const match = imageData.match(/^data:(image\/[\w+]+);base64,([\s\S]+)$/);
        if (!match) throw new Error("Invalid base64 data URL");
        contentType = match[1];
        buffer = Buffer.from(match[2], "base64");
    } else {
        const res = await fetch(imageData);
        buffer = Buffer.from(await res.arrayBuffer());
        contentType = res.headers.get("content-type") || "image/jpeg";
    }

    const sb = getSupabase();
    const { data, error } = await sb.storage
        .from("archive-images")
        .upload(fileName, buffer, { contentType, upsert: true });

    if (error) throw error;

    const {
        data: { publicUrl },
    } = sb.storage.from("archive-images").getPublicUrl(data.path);

    return publicUrl;
}

export interface ArchiveEntry {
    id: string;
    original_image_url: string;
    generated_image_url: string;
    prompt: string;
    provider: string;
    created_at: string;
}

export async function saveArchiveEntry(
    originalImageUrl: string,
    generatedImageUrl: string,
    prompt: string,
    provider: string
): Promise<void> {
    const { error } = await getSupabase().from("archives").insert({
        original_image_url: originalImageUrl,
        generated_image_url: generatedImageUrl,
        prompt,
        provider,
    });

    if (error) throw error;
}

export async function getArchiveEntries(
    page: number = 1,
    limit: number = 20
): Promise<{ data: ArchiveEntry[]; count: number }> {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await getSupabase()
        .from("archives")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(from, to);

    if (error) throw error;
    return { data: data || [], count: count || 0 };
}

export async function deleteArchiveEntry(id: string): Promise<void> {
    const sb = getSupabase();

    const { data: entry } = await sb
        .from("archives")
        .select("original_image_url, generated_image_url")
        .eq("id", id)
        .single();

    if (entry) {
        const paths: string[] = [];
        for (const url of [
            entry.original_image_url,
            entry.generated_image_url,
        ]) {
            const match = url.match(/archive-images\/(.+)$/);
            if (match) paths.push(match[1]);
        }
        if (paths.length > 0) {
            await sb.storage.from("archive-images").remove(paths);
        }
    }

    const { error } = await sb.from("archives").delete().eq("id", id);
    if (error) throw error;
}
