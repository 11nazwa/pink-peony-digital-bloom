"""Pink Peony Digital Bloom - backend Flask.

Python melayani halaman & file statis; animasi dirender real-time di browser (Canvas).
"""
import os

from flask import Flask, jsonify, render_template

app = Flask(__name__)
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 3600  # cache aset statis 1 jam


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/healthz")
def healthz():
    """Endpoint cek kesehatan (dipakai Render / uji setelah deploy)."""
    return jsonify(status="ok")


@app.after_request
def secure_headers(resp):
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["Referrer-Policy"] = "no-referrer"
    return resp


if __name__ == "__main__":  # hanya untuk development lokal
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=os.environ.get("FLASK_DEBUG") == "1")
