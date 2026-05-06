import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "./index.js";

vi.mock("./cloudinaryConfig.js", () => {
  return {
    default: {
      uploader: {
        upload: vi.fn(),
        destroy: vi.fn(),
      },
    },
  };
});

import cloudinary from "./cloudinaryConfig.js";

describe("Image API", () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("POST /api/uploadImage", () => {

    it("sikeres képfeltöltés", async () => {
      cloudinary.uploader.upload.mockResolvedValue({
        secure_url: "http://test.com/image.jpg",
        public_id: "test123",
      });

      const res = await request(app).post("/api/uploadImage").send({ image: "base64-image" });
      expect(res.statusCode).toBe(200);
      expect(res.body.url).toBe("http://test.com/image.jpg");
      expect(res.body.public_id).toBe("test123");
      expect(res.body.serverMsg).toBe("Sikeres képfeltöltés");
    });

    it("hiba esetén 500-at ad vissza", async () => {
      cloudinary.uploader.upload.mockRejectedValue(new Error("upload error"));

      const res = await request(app).post("/api/uploadImage").send({ image: "base64-image" });
      expect(res.statusCode).toBe(500);
      expect(res.body.serverMsg).toBe("A kép feltöltése sikertelen!");
    });

  });

  describe("POST /api/deleteImage", () => {

    it("sikeres törlés", async () => {
      cloudinary.uploader.destroy.mockResolvedValue({
        result: "ok",
      });

      const res = await request(app).post("/api/deleteImage").send({ public_id: "test123" });
      expect(res.statusCode).toBe(200);
      expect(res.body.serverMsg).toBe("Sikeresen töröltük a képet!");
    });

    it("nem található kép", async () => {
      cloudinary.uploader.destroy.mockResolvedValue({
        result: "not found",
      });

      const res = await request(app).post("/api/deleteImage").send({ public_id: "bad-id" });
      expect(res.statusCode).toBe(404);
      expect(res.body.serverMsg).toBe("Nem találtuk a képet.");
    });

    it("hiba esetén 500", async () => {
      cloudinary.uploader.destroy.mockRejectedValue(new Error("delete error"));

      const res = await request(app).post("/api/deleteImage").send({ public_id: "test123" });
      expect(res.statusCode).toBe(500);
      expect(res.body.serverMsg).toBe("A képet nem tudtuk törölni");
    });

  });

});