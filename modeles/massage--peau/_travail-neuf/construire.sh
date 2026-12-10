#!/bin/sh
# Assemble _commun/peau.js et copie la feuille de style.
cd "$(dirname "$0")" && cat 00-entete.js 01-donnees.js 02-photos.js 03-dates.js 04-site.js > ../_commun/peau.js && cp peau.css ../_commun/peau.css && node -e "new Function(require('fs').readFileSync('../_commun/peau.js','utf8'))" && echo construit
