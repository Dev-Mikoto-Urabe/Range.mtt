package main

import (
	_ "embed"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"time"
)

//go:embed index.html
var page []byte

const token = "ranges-mtt-launcher"
const firstPort = 51742

var (
	mu      sync.Mutex
	lastHB  time.Time
	byeAt   time.Time
	started = time.Now()
	hbSeen  bool
	logf    *os.File
)

func logLine(format string, a ...any) {
	if logf != nil {
		fmt.Fprintf(logf, time.Now().Format("2006-01-02 15:04:05")+" "+format+"\n", a...)
	}
}

func dataDir() string {
	base := os.Getenv("LOCALAPPDATA")
	if base == "" {
		if h, err := os.UserConfigDir(); err == nil {
			base = h
		} else {
			base = os.TempDir()
		}
	}
	d := filepath.Join(base, "RangesMTT")
	os.MkdirAll(d, 0o755)
	return d
}

const hbScript = `<script>(function(){function hb(){try{fetch('/hb',{cache:'no-store'}).catch(function(){})}catch(e){}}hb();setInterval(hb,3000);addEventListener('pagehide',function(){try{navigator.sendBeacon('/bye')}catch(e){}})})();</script>`

func serve(ln net.Listener) {
	mux := http.NewServeMux()
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" && r.URL.Path != "/index.html" {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		s := string(page)
		if i := strings.LastIndex(s, "</body>"); i >= 0 {
			s = s[:i] + hbScript + s[i:]
		} else {
			s += hbScript
		}
		io.WriteString(w, s)
	})
	mux.HandleFunc("/hb", func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		lastHB = time.Now()
		if !hbSeen {
			logLine("page connectée")
		}
		hbSeen = true
		mu.Unlock()
		w.Header().Set("Cache-Control", "no-store")
		w.WriteHeader(204)
	})
	mux.HandleFunc("/bye", func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		byeAt = time.Now()
		mu.Unlock()
		w.WriteHeader(204)
	})
	mux.HandleFunc("/ping-ranges-mtt", func(w http.ResponseWriter, r *http.Request) { io.WriteString(w, token) })
	srv := &http.Server{Handler: mux}
	go srv.Serve(ln)
}

func isOurs(port int) bool {
	c := http.Client{Timeout: 700 * time.Millisecond}
	r, err := c.Get(fmt.Sprintf("http://127.0.0.1:%d/ping-ranges-mtt", port))
	if err != nil {
		return false
	}
	defer r.Body.Close()
	b, _ := io.ReadAll(io.LimitReader(r.Body, 100))
	return string(b) == token
}

func findBrowser() (string, string) {
	if p := os.Getenv("RM_BROWSER"); p != "" {
		return p, "perso"
	}
	if runtime.GOOS != "windows" {
		for _, n := range []string{"microsoft-edge", "google-chrome", "chromium", "chromium-browser"} {
			if p, err := exec.LookPath(n); err == nil {
				return p, n
			}
		}
		return "", ""
	}
	var c []string
	for _, env := range []string{"ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"} {
		b := os.Getenv(env)
		if b == "" {
			continue
		}
		c = append(c, filepath.Join(b, `Microsoft\Edge\Application\msedge.exe`), filepath.Join(b, `Google\Chrome\Application\chrome.exe`), filepath.Join(b, `BraveSoftware\Brave-Browser\Application\brave.exe`))
	}
	for _, p := range c {
		if st, err := os.Stat(p); err == nil && !st.IsDir() {
			return p, filepath.Base(p)
		}
	}
	for _, n := range []string{"msedge.exe", "chrome.exe"} {
		if p, err := exec.LookPath(n); err == nil {
			return p, n
		}
	}
	return "", ""
}

func openWindow(url string) error {
	if os.Getenv("RM_NOBROWSER") == "1" {
		logLine("pas de navigateur (test)")
		return nil
	}
	if p, name := findBrowser(); p != "" {
		prof := filepath.Join(dataDir(), "profil")
		args := []string{"--app=" + url, "--user-data-dir=" + prof, "--window-size=1280,860", "--no-first-run", "--no-default-browser-check", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-features=Translate", "--lang=fr"}
		args = append(args, strings.Fields(os.Getenv("RM_ARGS"))...)
		cmd := exec.Command(p, args...)
		if err := cmd.Start(); err == nil {
			logLine("fenêtre ouverte avec %s (%s)", name, p)
			return nil
		} else {
			logLine("échec lancement %s : %v", p, err)
		}
	}
	// repli : navigateur par défaut
	logLine("repli : navigateur par défaut")
	return openDefault(url)
}

func main() {
	d := dataDir()
	logf, _ = os.OpenFile(filepath.Join(d, "journal.txt"), os.O_CREATE|os.O_WRONLY|os.O_APPEND, 0o644)
	logLine("démarrage, système %s", runtime.GOOS)
	var ln net.Listener
	port := 0
	for p := firstPort; p < firstPort+12; p++ {
		if isOurs(p) {
			logLine("instance déjà lancée sur %d : on ouvre une fenêtre", p)
			if err := openWindow(fmt.Sprintf("http://127.0.0.1:%d/", p)); err != nil {
				fail("Impossible d'ouvrir la fenêtre : " + err.Error())
			}
			return
		}
		l, err := net.Listen("tcp", fmt.Sprintf("127.0.0.1:%d", p))
		if err == nil {
			ln, port = l, p
			break
		}
		logLine("port %d occupé : %v", p, err)
	}
	if ln == nil {
		l, err := net.Listen("tcp", "127.0.0.1:0")
		if err != nil {
			fail("Impossible de démarrer le serveur local : " + err.Error())
			return
		}
		ln = l
		port = l.Addr().(*net.TCPAddr).Port
	}
	logLine("serveur sur le port %d", port)
	serve(ln)
	if os.Getenv("RM_PORTFILE") != "" {
		os.WriteFile(os.Getenv("RM_PORTFILE"), []byte(fmt.Sprint(port)), 0o644)
	}
	if err := openWindow(fmt.Sprintf("http://127.0.0.1:%d/", port)); err != nil {
		fail("Impossible d'ouvrir la fenêtre : " + err.Error())
		return
	}
	hbTimeout := 180 * time.Second
	grace := 6 * time.Second
	if v := os.Getenv("RM_FAST"); v == "1" {
		hbTimeout, grace = 6*time.Second, 2*time.Second
	}
	for {
		time.Sleep(500 * time.Millisecond)
		mu.Lock()
		now := time.Now()
		quit := ""
		if !hbSeen && now.Sub(started) > 90*time.Second {
			quit = "aucune page connectée"
		} else if hbSeen && !byeAt.IsZero() && now.Sub(byeAt) > grace && lastHB.Before(byeAt) {
			quit = "fenêtre fermée"
		} else if hbSeen && now.Sub(lastHB) > hbTimeout {
			quit = "plus de signal de la page"
		}
		mu.Unlock()
		if quit != "" {
			logLine("arrêt : %s", quit)
			return
		}
	}
}
