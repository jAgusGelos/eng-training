#!/usr/bin/env bash
# pestaña 05-databases (regenerado en cada corrida de launch.sh)
printf "\033]0;%s\007" 05-databases
cd /home/agus/Escritorio/eng-training/interview-prep || exit 1
export GOAL_FILE=/home/agus/Escritorio/eng-training/interview-prep/.workspace/sessions/corpus-lessons/05-databases.md
export SESSION_NAME=corpus-lessons\ -\ 05-databases
exec bash -ic 'ccok --name "$SESSION_NAME" "/goal $GOAL_FILE"; exec bash'
