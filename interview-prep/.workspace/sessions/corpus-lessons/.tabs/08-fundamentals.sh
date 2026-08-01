#!/usr/bin/env bash
# pestaña 08-fundamentals (regenerado en cada corrida de launch.sh)
printf "\033]0;%s\007" 08-fundamentals
cd /home/agus/Escritorio/eng-training/interview-prep || exit 1
export GOAL_FILE=/home/agus/Escritorio/eng-training/interview-prep/.workspace/sessions/corpus-lessons/08-fundamentals.md
export SESSION_NAME=corpus-lessons\ -\ 08-fundamentals
exec bash -ic 'ccok --name "$SESSION_NAME" "/goal $GOAL_FILE"; exec bash'
