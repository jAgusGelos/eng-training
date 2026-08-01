#!/usr/bin/env bash
# pestaña 01-javascript (regenerado en cada corrida de launch.sh)
printf "\033]0;%s\007" 01-javascript
cd /home/agus/Escritorio/eng-training/interview-prep || exit 1
export GOAL_FILE=/home/agus/Escritorio/eng-training/interview-prep/.workspace/sessions/corpus-lessons/01-javascript.md
export SESSION_NAME=corpus-lessons\ -\ 01-javascript
exec bash -ic 'ccok --name "$SESSION_NAME" "/goal $GOAL_FILE"; exec bash'
