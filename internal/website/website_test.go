package website

import (
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/require"
)

func TestPublicRoutes(t *testing.T) {
	r := gin.New()
	Register(r)
	for _, tc := range []struct {
		path, accept, content string
		status                int
	}{
		{"/", "*/*", "application/json", 200},
		{"/", "application/json", "application/json", 200},
		{"/", "text/html,application/xhtml+xml,*/*;q=0.8", "text/html", 200},
		{"/search?q=abc", "", "text/html", 200},
		{"/poem", "", "text/html", 200},
		{"/authors", "", "text/html", 200},
		{"/favorites", "", "text/html", 200},
		{"/docs", "", "text/html", 200},
		{"/assets/app.js", "", "text/javascript", 200},
		{"/assets/site.css", "", "text/css", 200},
		{"/assets/seal.png", "", "image/png", 200},
		{"/assets/river.webp", "", "image/webp", 200},
		{"/assets/", "", "", 404},
		{"/data/poetry.db", "", "", 404},
		{"/assets/../config.yaml", "", "", 404},
		{"/playground", "", "", 404},
	} {
		req := httptest.NewRequest("GET", tc.path, nil)
		req.Header.Set("Accept", tc.accept)
		rec := httptest.NewRecorder()
		r.ServeHTTP(rec, req)
		require.Equal(t, tc.status, rec.Code, tc.path)
		require.Contains(t, rec.Header().Get("Content-Type"), tc.content)
		if tc.path == "/" {
			require.Contains(t, rec.Header().Get("Vary"), "Accept")
		}
		if tc.status == 200 && tc.content != "application/json" {
			require.Contains(t, rec.Header().Get("Content-Security-Policy"), "frame-ancestors 'none'")
			req.Header.Set("If-None-Match", rec.Header().Get("ETag"))
			fresh := httptest.NewRecorder()
			r.ServeHTTP(fresh, req)
			require.Equal(t, 304, fresh.Code)
		}
	}
}

func TestNegotiation(t *testing.T) {
	for header, want := range map[string]bool{
		"": false, "*/*": false, "application/json": false, "text/html": true,
		"text/html;q=0, */*": false, "text/html;q=.5, application/json": false,
		"application/json;q=0.1, text/html;q=0.9": true, "TEXT/HTML; charset=UTF-8": true,
		"text/html;q=bogus": false,
	} {
		require.Equal(t, want, wantsHTML(header), header)
	}
}
