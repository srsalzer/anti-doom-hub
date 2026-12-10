#!/bin/bash
# Signs the Hub's shortcuts on your Mac and opens each one in Shortcuts, so you can add them.
# Shortcuts you add on the Mac sync to your iPhone through iCloud.
#
#   bash shortcuts/sign-all.sh                    # all of them
#   bash shortcuts/sign-all.sh "Hub Gate" "Hub Log"   # only these
#
# Needs macOS 12 or later, signed in to iCloud. Each shortcut that opens the Hub asks for your
# Hub's address when you add it: open the Hub, go to Data › iPhone setup, and tap Copy address.
# No -u: macOS ships bash 3.2, which treats an empty array as unset.
set -eo pipefail
cd "$(dirname "$0")"

if ! command -v shortcuts >/dev/null 2>&1; then
  echo "This needs a Mac: the shortcuts command comes with macOS 12 and later."
  exit 1
fi

mkdir -p signed
names=("$@")
if [ ${#names[@]} -eq 0 ]; then
  for f in unsigned/*.shortcut; do names+=("$(basename "$f" .shortcut)"); done
fi

ok=()
for n in "${names[@]}"; do
  in="unsigned/$n.shortcut"
  if [ ! -f "$in" ]; then echo "No file for \"$n\". The names are in shortcuts/unsigned."; continue; fi
  # The file keeps its exact name: the Hub runs these shortcuts by name.
  if shortcuts sign --mode anyone --input "$in" --output "signed/$n.shortcut"; then
    echo "Signed $n"; ok+=("$n")
  else
    echo "Could not sign $n. Check that you're signed in to iCloud, then run this again."
  fi
done

[ ${#ok[@]} -eq 0 ] && exit 1
echo
echo "Opening the signed shortcuts. For each one, click Add Shortcut. If you already have one with"
echo "that name, choose Replace. When it asks for your Hub's address, paste it."
for n in "${ok[@]}"; do
  open "signed/$n.shortcut"
  sleep 3
done
