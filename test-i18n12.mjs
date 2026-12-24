// 12.0 German pass: dynamic 12.0 status lines and HUD text translate fully
import * as I from './src/i18n.mjs';
let P=0,F=0;const ok=(c,m)=>{c?P++:F++;console.log((c?'PASS ':'FAIL ')+m);};
const C=[['CHECKING · Nexd5…','PRÜFE · Nexd5…'],['RIGHT · Nexd5 IS AS GOOD AS Ncxd5 · NEXT REVIEW IN 3 DAYS','RICHTIG · Nexd5 IST SO GUT WIE Ncxd5 · NÄCHSTE WIEDERHOLUNG IN 3 TAGEN'],
['NOT YET · a3 · THE BEST MOVE WAS Ncxd5 · BACK TOMORROW','NOCH NICHT · a3 · DER BESTE ZUG WAR Ncxd5 · MORGEN WIEDER'],['MISSED · a3 · THE BEST MOVE WAS Qxf7 · RATING 990 (-10)','VERPASST · a3 · DER BESTE ZUG WAR Qxf7 · WERTUNG 990 (-10)'],
['TAKE COMMAND · FROM MOVE 3… · YOU PLAY BLACK (Russia) · SOLDIER','KOMMANDO ÜBERNEHMEN · AB ZUG 3… · DU SPIELST SCHWARZ (Russland) · SOLDAT'],['US > 3. Nxf7# · BLAST · 4 PIECES DESTROYED','US > 3. Nxf7# · EXPLOSION · 4 FIGUREN ZERSTÖRT'],
['IRAN KING 2 FROM BORDER','IRAN-KÖNIG: 2 VON DER GRENZE'],['3 OF 5 SOLVED','3 VON 5 GELÖST'],['VETERAN (AGGRESSIVE) IS THINKING…','VETERAN (AGGRESSIV) DENKT NACH…'],['TAKE OVER · WHITE','ÜBERNEHMEN · WEISS'],
['Know Your Enemy','Kenne deinen Feind'],['Border Crossing','Grenzübertritt'],['Blast Radius','Explosionsradius'],['Race to the Border','Wettlauf zur Grenze'],['GOT IT','VERSTANDEN']];
for(const [a,b] of C)ok(I.t(a,'de')===b,a+' → '+I.t(a,'de'));
console.log(`\n${P} passed, ${F} failed`);process.exit(F?1:0);
