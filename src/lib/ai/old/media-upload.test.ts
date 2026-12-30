import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MAX_IMAGE_UPLOAD_BYTES, MAX_VIDEO_UPLOAD_BYTES, detectMediaKind, uploadMediaFile, validateMediaFile, type UploadFolder } from "./media-upload.ts";

describe("media-upload helpers", () => {
  it("detects images and videos by MIME type or file extension", () => {
    assert.equal(detectMediaKind(new File(["x"], "dish.jpg", { type: "image/jpeg" })), "image");
    assert.equal(detectMediaKind(new File(["x"], "dish.webp", { type: "" })), "image");
    assert.equal(detectMediaKind(new File(["x"], "step.mp4", { type: "video/mp4" })), "video");
    assert.equal(detectMediaKind(new File(["x"], "step.mov", { type: "" })), "video");
    assert.equal(detectMediaKind(new File(["x"], "evil.svg", { type: "image/svg+xml" })), null);
    assert.equal(detectMediaKind(new File(["x"], "notes.txt", { type: "text/plain" })), null);
  });

  it("validates allowed kinds and enforces separate size limits for images and videos", () => {
    const img = new File([new Uint8Array(128)], "photo.png", { type: "image/png" });
    const vid = new File([new Uint8Array(256)], "clip.webm", { type: "video/webm" });
    const svg = new File(["<svg/>"], "bad.svg", { type: "image/svg+xml" });

    assert.deepEqual(validateMediaFile(img, "image"), { ok: true, kind: "image" });
    assert.deepEqual(validateMediaFile(vid, "video"), { ok: true, kind: "video" });
    assert.deepEqual(validateMediaFile(vid, "media"), { ok: true, kind: "video" });

    const wrongImg = validateMediaFile(vid, "image");
    assert.equal(wrongImg.ok, false);
    if (!wrongImg.ok) assert.match(wrongImg.message, /JPEG, PNG, WebP, GIF, or AVIF/);

    const wrongVid = validateMediaFile(img, "video");
    assert.equal(wrongVid.ok, false);
    if (!wrongVid.ok) assert.match(wrongVid.message, /MP4, WebM, MOV, or OGG/);

    const badSvg = validateMediaFile(svg, "media");
    assert.equal(badSvg.ok, false);
    if (!badSvg.ok) assert.match(badSvg.message, /JPEG, PNG, WebP, GIF, AVIF.*MP4, WebM, MOV, OGG/);

    const hugeImg = validateMediaFile({ name: "huge.jpg", type: "image/jpeg", size: MAX_IMAGE_UPLOAD_BYTES + 1 }, "media");
    assert.equal(hugeImg.ok, false);
    if (!hugeImg.ok) assert.match(hugeImg.message, /10 MB/);

    const hugeVid = validateMediaFile({ name: "huge.mp4", type: "video/mp4", size: MAX_VIDEO_UPLOAD_BYTES + 1 }, "media");
    assert.equal(hugeVid.ok, false);
    if (!hugeVid.ok) assert.match(hugeVid.message, /100 MB/);
  });

  it("uploads images and videos to /admin/api/uploads with the requested entity folder", async () => {
    const folders: UploadFolder[] = ["posts", "recipes", "ingredients", "courses", "steps"];

    for (const folder of folders) {
      let capturedUrl = "";
      let capturedFolder = "";
      let capturedFileName = "";

      const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
        capturedUrl = String(input);
        const body = init?.body as FormData;
        capturedFolder = String(body.get("folder") ?? "");
        const file = body.get("file") as File;
        capturedFileName = file.name;
        return new Response(
          JSON.stringify({
            url: `https://blob.vercel-storage.com/${capturedFolder}/${capturedFileName}`,
            pathname: `${capturedFolder}/${capturedFileName}`,
            contentType: file.type,
            type: file.type.startsWith("video/") ? "video" : "image",
            size: file.size
          }),
          { status: 201, headers: { "content-type": "application/json" } }
        );
      }) as typeof fetch;

      const videoFile = new File([new Uint8Array(64)], "technique.mp4", { type: "video/mp4" });
      const result = await uploadMediaFile(videoFile, { folder, kind: "media", fetchFn: mockFetch });

      assert.equal(capturedUrl, "/admin/api/uploads");
      assert.equal(capturedFolder, folder);
      assert.equal(capturedFileName, "technique.mp4");
      assert.equal(result.url, `https://blob.vercel-storage.com/${folder}/technique.mp4`);
      assert.equal(result.kind, "video");
      assert.equal(result.contentType, "video/mp4");
    }
  });

  it("surfaces server error messages when upload fails", async () => {
    const mockFetch = (async () =>
      new Response(JSON.stringify({ message: "BLOB_READ_WRITE_TOKEN is not configured" }), {
        status: 503,
        headers: { "content-type": "application/json" }
      })) as typeof fetch;

    const file = new File([new Uint8Array(16)], "dish.png", { type: "image/png" });
    await assert.rejects(() => uploadMediaFile(file, { folder: "recipes", fetchFn: mockFetch }), /BLOB_READ_WRITE_TOKEN/);
  });
});
