#!/usr/bin/env bash
# Dopo ogni modifica: ricontrollo delle regole sui file di codice, e richiamo della skill security-basics sui file sensibili.
input=$(cat)
f=$(printf '%s' "$input" | jq -r '.tool_input.file_path // .tool_response.filePath // empty')
[ -n "$f" ] || exit 0
case "$f" in *.md|*.mdx|*.txt|*.rst|*.adoc) exit 0 ;; esac  # documentazione: niente da ricontrollare
cwd=$(printf '%s' "$input" | jq -r '.cwd // empty')
rel=${f#"$cwd"/}  # solo il percorso dentro il progetto, così le cartelle che lo contengono non contano
msg=""
code=0
case "$f" in
  *.ts|*.tsx|*.js|*.jsx|*.mjs|*.cjs|*.py|*.go|*.java|*.kt|*.kts|*.swift|*.dart|*.rb|*.php|*.cs|*.rs|*.scala|*.vue|*.svelte|*.sql|*.prisma|*.graphql|*.gql)
    code=1
    msg="Hai appena modificato $f. Se in questo task non hai ancora caricato la skill minchiate:clean-architecture (e, per codice lato server, minchiate:backend-design), caricala ora con lo strumento Skill e ricontrolla il file con le sue regole, struttura a livelli compresa. Se in questo file ci sono nomi non in inglese, traducili ora come indica la skill clean-architecture, con il nome originale in un commento accanto alla dichiarazione. Poi verifica il codice che hai scritto e quello che hai letto per questo task rispetto alle regole delle skill clean-architecture e backend-design. Altre violazioni nel codice esistente: non correggerle da solo, elencale a fine risposta e chiedi se sistemarle."
    ;;
esac
# ponytail: euristica su nomi e contenuto; un falso positivo costa solo un promemoria.
sensitive_path='auth|login|logout|signin|signup|session|token|jwt|oauth|passw|permission|role|(^|[^a-z])acls?([^a-z]|$)|polic|(^|[^a-z])rls([^a-z]|$)|secur|\.guard\.|(^|/)guards/|middleware|secret|credential|crypto|payment|billing|checkout|webhook|upload|admin|prompt|llm|\.rules$|(^|/)\.env'
sensitive_content='create policy|row level security|security definer|service_role|grant |revoke |request\.auth|allow (read|write)|jwt|bcrypt|argon2|password|api[_-]?key|secret|innerhtml|dangerouslysetinnerhtml|v-html|eval\(|child_process|subprocess|shell=true|queryrawunsafe|executerawunsafe|\.raw\(|system prompt|role: *.system'
if printf '%s' "$rel" | tr '[:upper:]' '[:lower:]' | grep -qE "$sensitive_path" \
   || { [ "$code" = 1 ] && [ -f "$f" ] && grep -qiIE "$sensitive_content" "$f"; }; then
  msg="${msg:+$msg }Questo file tocca un'area sensibile per la sicurezza (accessi, permessi, query, segreti, input esterni o prompt). Se in questo task non hai ancora caricato la skill minchiate:security-basics, caricala ora con lo strumento Skill e ricontrolla la modifica con le sue regole."
fi
[ -n "$msg" ] || exit 0
jq -n --arg m "$msg" '{hookSpecificOutput:{hookEventName:"PostToolUse",additionalContext:$m}}'
