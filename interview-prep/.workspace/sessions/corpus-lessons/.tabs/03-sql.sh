#!/usr/bin/env bash
# pestaña 03-sql (regenerado en cada corrida de launch.sh)
printf "\033]0;%s\007" 03-sql
cd /home/agus/Escritorio/eng-training/interview-prep || exit 1
export GOAL_FILE=/home/agus/Escritorio/eng-training/interview-prep/.workspace/sessions/corpus-lessons/03-sql.md
export SESSION_NAME=corpus-lessons\ -\ 03-sql
exec bash -ic 'ccok --name "$SESSION_NAME" "/goal $GOAL_FILE"; exec bash'
