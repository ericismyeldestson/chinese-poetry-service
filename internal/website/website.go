// Package website serves the public reader without exposing the application filesystem.
package website

import (
	"crypto/sha256"
	"embed"
	"fmt"
	"mime"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
)

//go:embed public
var assets embed.FS

// Register exposes only the reader routes and assets. A browser can request HTML
// at / while API clients retain the production discovery document.
func Register(router *gin.Engine) {
	index := file("index.html", "text/html; charset=utf-8")
	root := func(c *gin.Context) {
		c.Header("Vary", "Accept")
		if wantsHTML(c.GetHeader("Accept")) {
			index(c)
			return
		}
		c.Data(http.StatusOK, "application/json", []byte(`{"name":"Chinese Poetry Service","version":"v2.0.0","rest":"/api/v1","health":"/api/v1/health","graphql":"/graphql","source":"https://github.com/ericismyeldestson/chinese-poetry-service"}`))
	}
	routes := map[string]gin.HandlerFunc{
		"/": root, "/search": index, "/authors": index, "/favorites": index, "/poem": index, "/docs": file("docs.html", "text/html; charset=utf-8"),
		"/assets/site.css": file("site.css", "text/css; charset=utf-8"), "/assets/app.js": file("app.js", "text/javascript; charset=utf-8"),
		"/assets/river.webp": file("river.webp", "image/webp"), "/assets/seal.png": file("seal.png", "image/png"),
	}
	for path, handler := range routes {
		router.GET(path, handler)
		router.HEAD(path, handler)
	}
}

func file(name, contentType string) gin.HandlerFunc {
	data, err := assets.ReadFile("public/" + name)
	if err != nil {
		panic(err)
	}
	tag := fmt.Sprintf(`"%x"`, sha256.Sum256(data))
	return func(c *gin.Context) {
		c.Header("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
		c.Header("Referrer-Policy", "strict-origin-when-cross-origin")
		c.Header("X-Content-Type-Options", "nosniff")
		c.Header("ETag", tag)
		if strings.HasSuffix(name, ".html") {
			c.Header("Cache-Control", "no-cache")
		} else {
			c.Header("Cache-Control", "public, max-age=3600")
		}
		if c.GetHeader("If-None-Match") == tag {
			c.Status(http.StatusNotModified)
			return
		}
		c.Data(http.StatusOK, contentType, data)
	}
}

// Default to the original JSON discovery response, including for */*.
// Explicit media types honor q values and use client order to break ties.
func wantsHTML(accept string) bool {
	best, html := 0.0, false
	for _, item := range strings.Split(accept, ",") {
		media, params, err := mime.ParseMediaType(strings.TrimSpace(item))
		if err != nil || (media != "text/html" && media != "application/json") {
			continue
		}
		q := 1.0
		if raw, ok := params["q"]; ok {
			q, err = strconv.ParseFloat(raw, 64)
			if err != nil || q > 1 {
				continue
			}
		}
		if q > best {
			best = q
			html = media == "text/html"
		}
	}
	return html
}
