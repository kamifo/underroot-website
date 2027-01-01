// Serve Godot's large files in order with at most three chunk requests per file.
(() => {
  const request = window.fetch.bind(window);
  const sizes = new Map([['index.pck', 194398204], ['index.wasm', 37695054]]);
  const partSize = 6000000;
  async function getPart(path, n, size) {
    const name = path + '.' + String(n).padStart(2, '0') + '?v=rc75a';
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await request(name, {cache: attempt ? 'reload' : 'default'});
        if (!response.ok) throw Error('HTTP ' + response.status);
        const data = new Uint8Array(await response.arrayBuffer());
        if (data.length !== size) throw Error('Incomplete file');
        return data;
      } catch (error) {
        if (attempt === 2) return {error: new Error('Unable to load ' + name + '. Refresh to try again.')};
        await new Promise(resolve => setTimeout(resolve, 600 * (attempt + 1)));
      }
    }
  }
  window.fetch = async (input, options) => {
    const url = new URL(input instanceof Request ? input.url : input, document.baseURI);
    const file = url.pathname.split('/').pop();
    if (!sizes.has(file) || url.href !== new URL(file, document.baseURI).href) return request(input, options);
    const total = sizes.get(file);
    const count = Math.ceil(total / partSize);
    let next = 0;
    const queue = [];
    const body = new ReadableStream({
      async pull(controller) {
        while (next < count && queue.length < 3) {
          queue.push(getPart(url.href, next, Math.min(partSize, total - next * partSize)));
          next++;
        }
        const data = await queue.shift();
        if (data.error) return controller.error(data.error);
        controller.enqueue(data);
        if (!queue.length && next === count) controller.close();
      }
    });
    return new Response(body, {headers: {
      'Content-Length': String(total),
      'Content-Type': file === 'index.wasm' ? 'application/wasm' : 'application/octet-stream'
    }});
  };
})();