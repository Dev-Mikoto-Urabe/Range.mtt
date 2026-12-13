//go:build !windows

package main

import (
	"fmt"
	"os/exec"
)

func openDefault(url string) error { return exec.Command("xdg-open", url).Start() }

func fail(msg string) { logLine("ERREUR : %s", msg); fmt.Println(msg) }
