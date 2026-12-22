#!/bin/sh
# Serve the tracker at http://localhost:8000 (the page fetches data/deals.xlsx, so it must be served over http).
# Sends no-cache headers so the browser always picks up edited scripts and a replaced workbook.
cd "$(dirname "$0")/site" && echo "Mind the Gap → http://localhost:${PORT:-8000}" && python3 -c '
import http.server, os
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        super().end_headers()
http.server.ThreadingHTTPServer(("", int(os.environ.get("PORT", 8000))), H).serve_forever()
'
