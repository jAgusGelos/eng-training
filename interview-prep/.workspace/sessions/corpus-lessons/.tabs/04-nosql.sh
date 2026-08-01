#!/usr/bin/env bash
# pestaña 04-nosql (regenerado en cada corrida de launch.sh)
printf "\033]0;%s\007" 04-nosql
cd /home/agus/Escritorio/eng-training/interview-prep || exit 1
export GOAL_FILE=/home/agus/Escritorio/eng-training/interview-prep/.workspace/sessions/corpus-lessons/04-nosql.md
export SESSION_NAME=corpus-lessons\ -\ 04-nosql
exec bash -ic 'ccok --name "$SESSION_NAME" "/goal $GOAL_FILE"; exec bash'
