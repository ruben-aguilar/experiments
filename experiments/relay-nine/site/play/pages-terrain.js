// The browser decodes HTTP compression before Godot reads a response.
// GitHub Pages leaves the transport headers visible. Hide those headers for
// maps and story images so Godot does not try to decompress them twice.
(() => {
  const browserFetch = window.fetch.bind(window);
  const directory = new URL("./", window.location.href);
  const mapName = /^index\.tide-\d{2}\.(wide|tall)\.[a-f0-9]{12}\.bin$/;
  const storyName = /^index\.story\.\d{2}[ab]?\.[a-f0-9]{12}\.webp$/;

  window.fetch = async (input, options) => {
    const response = await browserFetch(input, options);
    if (response.status !== 200 || !response.url || !response.headers.has("Content-Encoding")) {
      return response;
    }

    const url = new URL(response.url);
    const name = url.pathname.slice(directory.pathname.length);
    if (url.origin !== directory.origin || !url.pathname.startsWith(directory.pathname) ||
        !(mapName.test(name) || storyName.test(name))) {
      return response;
    }

    const headers = new Headers(response.headers);
    headers.delete("Content-Encoding");
    headers.delete("Content-Length");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  };
})();
