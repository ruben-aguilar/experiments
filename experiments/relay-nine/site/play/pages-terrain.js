// The browser decodes HTTP compression before Godot reads a map response.
// GitHub Pages leaves the transport headers visible. Hide those headers for
// map files so Godot reads the decoded bytes without trying to unzip them.
(() => {
  const browserFetch = window.fetch.bind(window);
  const directory = new URL("./", window.location.href);
  const mapName = /^index\.tide-\d{2}\.(wide|tall)\.[a-f0-9]{12}\.bin$/;

  window.fetch = async (input, options) => {
    const response = await browserFetch(input, options);
    if (response.status !== 200 || !response.url || !response.headers.has("Content-Encoding")) {
      return response;
    }

    const url = new URL(response.url);
    if (url.origin !== directory.origin || !url.pathname.startsWith(directory.pathname) ||
        !mapName.test(url.pathname.slice(directory.pathname.length))) {
      return response;
    }

    const headers = new Headers(response.headers);
    headers.delete("Content-Encoding");
    headers.delete("Content-Length");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  };
})();
