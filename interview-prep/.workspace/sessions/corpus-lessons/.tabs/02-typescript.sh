#!/usr/bin/env bash
# pestaña 02-typescript (regenerado en cada corrida de launch.sh)
printf "\033]0;%s\007" 02-typescript
cd /home/agus/Escritorio/eng-training/interview-prep || exit 1
export GOAL_FILE=/home/agus/Escritorio/eng-training/interview-prep/.workspace/sessions/corpus-lessons/02-typescript.md
export SESSION_NAME=corpus-lessons\ -\ 02-typescript
exec bash -ic 'ccok --name "$SESSION_NAME" "/goal $GOAL_FILE"; exec bash'
