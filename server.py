import http.server, os, webbrowser
from pathlib import Path
os.chdir(Path(__file__).parent)
class Studio(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.mjs':'text/javascript','.wasm':'application/wasm','.js':'text/javascript'}
with http.server.ThreadingHTTPServer(('127.0.0.1',0),Studio) as server:
    url = 'http://127.0.0.1:%s/' % server.server_port
    print('Ascension is running at',url,'  Close this window to stop.')
    webbrowser.open(url)
    server.serve_forever()
