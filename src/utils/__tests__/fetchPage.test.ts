import { afterEach, describe, expect, it, vi } from "vitest";
import { BlockedUrlError, fetchPage, readPage } from "@/utils/fetchPage";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);
afterEach(() => fetchMock.mockReset());

const redirect = (location: string) => new Response(null, { status: 302, headers: { location } });

describe("fetchPage", () => {
  it.each([
    "http://localhost:3000/",
    "http://localhost./",
    "http://127.0.0.1/",
    "http://169.254.169.254/latest/meta-data",
    "http://[::ffff:10.0.0.1]/",
    "file:///etc/passwd",
  ])("refuses %s without requesting it", async (url) => {
    await expect(fetchPage(url, {})).rejects.toBeInstanceOf(BlockedUrlError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses a public page that redirects to a private address", async () => {
    fetchMock.mockResolvedValueOnce(redirect("http://192.168.1.1/admin"));
    await expect(fetchPage("https://a.test/", {})).rejects.toBeInstanceOf(BlockedUrlError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("follows relative redirects", async () => {
    fetchMock.mockResolvedValueOnce(redirect("/soup")).mockResolvedValueOnce(new Response("ok"));
    const response = await fetchPage("https://a.test/old", {});
    expect(await readPage(response)).toBe("ok");
    expect(fetchMock.mock.calls[1][0]).toBe("https://a.test/soup");
  });

  it("gives up on redirect loops", async () => {
    fetchMock.mockImplementation(async () => redirect("https://a.test/"));
    await expect(fetchPage("https://a.test/", {})).rejects.toThrow("Too many redirects");
  });
});

it("readPage stops at the size limit", async () => {
  await expect(readPage(new Response("12345"), 4)).rejects.toThrow("Page is too large");
});
