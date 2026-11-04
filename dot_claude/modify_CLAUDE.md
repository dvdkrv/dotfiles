{{- /* chezmoi:modify-template */ -}}
{{- /* Claude Code imports the shared global instructions (~/.agents/AGENTS.md). Other @imports, which
       installers add (for example @RTK.md), are kept in order; any other text is replaced, so
       instructions belong in the shared file. */ -}}
{{- $import := "@~/.agents/AGENTS.md" -}}
{{- $kept := list -}}
{{- range splitList "\n" (.chezmoi.stdin | replace "\r\n" "\n") -}}
{{-   $line := trim . -}}
{{-   if and (hasPrefix "@" $line) (ne $line $import) -}}{{- $kept = append $kept $line -}}{{- end -}}
{{- end -}}
{{ $import }}
{{ range $kept }}{{ . }}
{{ end -}}
