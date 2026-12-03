#!/bin/zsh
# A working copy of the project for parallel work: ~/Downloads/.aa-forks/<name>, sharing this project's node_modules.
# Not in /tmp: a restart wipes /tmp, and on 9 Nov 2026 it took nine builders' unsaved work with it.
# The copy builds and tests itself (scripts/qa/build.sh and run.cjs find their own project). Photo source folders,
# the build output and snapshots are left out.
[[ -z $1 ]] && { echo "usage: fork.sh <name>"; exit 1; }
SRC="${0:A:h}/../.."
DST="${AA_FORKS:-$HOME/Downloads/.aa-forks}/$1"
mkdir -p "$DST"
rsync -a --exclude /node_modules --exclude /.next --exclude /.snapshots --exclude /images --exclude /Bangalore_Pics --exclude /bangalore_images1 --exclude /IMG_5628.HEIC "$SRC/" "$DST/"
ln -sfn "${SRC:A}/node_modules" "$DST/node_modules"
echo "$DST"
