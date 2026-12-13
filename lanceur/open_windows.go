//go:build windows

package main

import (
	"os/exec"
	"syscall"
	"unsafe"
)

func openDefault(url string) error {
	return exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
}

func fail(msg string) {
	logLine("ERREUR : %s", msg)
	t, _ := syscall.UTF16PtrFromString("Ranges MTT")
	m, _ := syscall.UTF16PtrFromString(msg + "\n\nOuvre à la place le fichier « Ranges MTT.html » du même dossier (double-clic).")
	syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(m)), uintptr(unsafe.Pointer(t)), 0x10)
}
