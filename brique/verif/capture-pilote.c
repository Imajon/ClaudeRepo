/* Variante de capture.c : les boutons sont lus dans le fichier de la variable PILOTE (un octet par image : bit0 G, bit1 D, bit2 P3) au lieu du scenario fixe. Compiler : compiler-capture-pilote.bat */
/* Capture d'ecran d'un jeu (copie de verif.c qui garde la liste des appels de dessin des images demandees) Berry avant envoi a la console : memes sources et memes reglages que c3-berry.
   Lit le programme sur l'entree standard, le charge, appelle debut() puis 600 images de maj()/dessine() (10 s de jeu,
   boutons appuyes au hasard). Ecrit une ligne JSON : {"ok":true,...} ou {"ok":false,"erreur":"jeu:12: ..."}.
   Compiler : voir compiler-verif.bat (Windows) ou "postinstall" dans package.json (serveur). */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include "berry.h"
#include "be_vm.h"
#include "be_gc.h"

static char erreur[400]; static int errN = 0;
void berry_sortie(const char *s, size_t n) {       /* print() et erreurs du script */
  for (size_t i = 0; i < n && errN < (int)sizeof erreur - 1; i++) erreur[errN++] = s[i];
  erreur[errN] = 0;
}
static clock_t debutAppel;
static void heartbeat(bvm *v, int ev, ...) {       /* meme garde que la console : un appel ne doit pas tourner 0,5 s */
  if (ev == BE_OBS_VM_HEARTBEAT && clock() - debutAppel > CLOCKS_PER_SEC / 5) be_raise(v, "temps_error", "le script tourne trop longtemps (boucle sans fin ?)");
}
static int bt[3], btAv[3], image = 0, camX = 0, camY = 0, fond = 0x0841, rec = 0;
static int I(bvm *v, int i, int def) { return be_top(v) >= i ? (int)be_toint(v, i) : def; }
/* chaque appel de dessin devient une ligne : lettre, arguments (camera deja retiree, comme le firmware) */
static int f_rect(bvm *v)   { if (rec) printf("R %d %d %d %d %d\n", I(v,1,0)-camX, I(v,2,0)-camY, I(v,3,0), I(v,4,0), I(v,5,0xFFFF)); be_return_nil(v); }
static int f_cadre(bvm *v)  { if (rec) printf("C %d %d %d %d %d\n", I(v,1,0)-camX, I(v,2,0)-camY, I(v,3,0), I(v,4,0), I(v,5,0xFFFF)); be_return_nil(v); }
static int f_disque(bvm *v) { if (rec) printf("D %d %d %d %d\n", I(v,1,0)-camX, I(v,2,0)-camY, I(v,3,0), I(v,4,0xFFFF)); be_return_nil(v); }
static int f_cercle(bvm *v) { if (rec) printf("O %d %d %d %d\n", I(v,1,0)-camX, I(v,2,0)-camY, I(v,3,0), I(v,4,0xFFFF)); be_return_nil(v); }
static int f_ligne(bvm *v)  { if (rec) printf("L %d %d %d %d %d\n", I(v,1,0)-camX, I(v,2,0)-camY, I(v,3,0)-camX, I(v,4,0)-camY, I(v,5,0xFFFF)); be_return_nil(v); }
static int f_tri(bvm *v)    { if (rec) printf("V %d %d %d %d %d %d %d\n", I(v,1,0)-camX, I(v,2,0)-camY, I(v,3,0)-camX, I(v,4,0)-camY, I(v,5,0)-camX, I(v,6,0)-camY, I(v,7,0xFFFF)); be_return_nil(v); }
static int f_texte(bvm *v)  { if (rec) { const char *s = be_top(v) >= 3 ? be_tostring(v, 3) : ""; int t = I(v,5,1); t = t < 1 ? 1 : t > 6 ? 6 : t; printf("T %d %d %d %d ", I(v,1,0)-camX, I(v,2,0)-camY, I(v,4,0xFFFF), t); for (; *s; s++) putchar(*s == '\n' ? ' ' : *s); putchar('\n'); } be_return_nil(v); }
static int f_image(bvm *v)  { if (rec) printf("I %d %d %d %d %d %d\n", I(v,1,0), I(v,2,0)-camX, I(v,3,0)-camY, I(v,4,0), I(v,5,1), be_top(v) >= 6 && be_tobool(v, 6)); be_return_nil(v); }
static int f_fond(bvm *v)   { fond = I(v, 1, 0); be_return_nil(v); }
static int f_camera(bvm *v) { camX = I(v, 1, 0); camY = I(v, 2, 0); be_return_nil(v); }
static int f_rien(bvm *v) { be_return_nil(v); }
static int f_rgb(bvm *v) { int r = I(v, 1, 0), g = I(v, 2, 0), b = I(v, 3, 0); be_pushint(v, ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)); be_return(v); }
static int f_bouton(bvm *v) { int k = I(v, 1, 0); be_pushbool(v, k >= 0 && k < 3 && bt[k]); be_return(v); }
static int f_appui(bvm *v) { int k = I(v, 1, 0); be_pushbool(v, k >= 0 && k < 3 && bt[k] && !btAv[k]); be_return(v); }
static int f_lache(bvm *v) { int k = I(v, 1, 0); be_pushbool(v, k >= 0 && k < 3 && !bt[k] && btAv[k]); be_return(v); }
static int f_temps(bvm *v) { be_pushreal(v, 2.0f + image / 60.0f); be_return(v); }
static int f_hasard(bvm *v) { int a = I(v, 1, 0), b = I(v, 2, 0); be_pushint(v, b >= a ? a + rand() % (b - a + 1) : a); be_return(v); }
static int f_envoie(bvm *v) { be_pushbool(v, 1); be_return(v); }
static int f_recois(bvm *v) { be_newobject(v, "list"); be_pop(v, 1); be_return(v); }
static int f_moi(bvm *v) { be_pushint(v, 4242); be_return(v); }
static int appelle(bvm *vm, const char *nom, int argc, float a) {
  if (!be_getglobal(vm, nom) || !be_isfunction(vm, -1)) { be_pop(vm, 1); return 1; }
  if (argc) be_pushreal(vm, a);
  debutAppel = clock();
  if (be_pcall(vm, argc)) { errN = 0; be_dumpexcept(vm); return 0; }
  be_pop(vm, argc + 1); return 1;
}
static unsigned char PIL[4000]; static int NPIL = 0;
static void phase(int i) {
  memcpy(btAv, bt, sizeof bt); bt[0] = bt[1] = bt[2] = 0;
  if (i < NPIL) { bt[0] = PIL[i] & 1; bt[1] = PIL[i] >> 1 & 1; bt[2] = PIL[i] >> 2 & 1; }
}
int main(int argc, char **argv) {                  /* argv : les numeros d'images (60 par seconde) a capturer */
  static char src[65536]; size_t n = fread(src, 1, sizeof src - 1, stdin); src[n] = 0;
  srand(1); { FILE *pf = fopen(getenv("PILOTE"), "rb"); if (pf) { NPIL = (int)fread(PIL, 1, sizeof PIL, pf); fclose(pf); } }
  bvm *vm = be_vm_new(); be_set_obs_hook(vm, heartbeat);
  be_regfunc(vm, "rect", f_rect); be_regfunc(vm, "cadre", f_cadre); be_regfunc(vm, "disque", f_disque); be_regfunc(vm, "cercle", f_cercle);
  be_regfunc(vm, "ligne", f_ligne); be_regfunc(vm, "tri", f_tri); be_regfunc(vm, "image", f_image); be_regfunc(vm, "texte", f_texte);
  be_regfunc(vm, "fond", f_fond); be_regfunc(vm, "camera", f_camera); be_regfunc(vm, "son", f_rien); be_regfunc(vm, "score", f_rien);
  be_regfunc(vm, "rgb", f_rgb); be_regfunc(vm, "bouton", f_bouton); be_regfunc(vm, "appui", f_appui);
  be_regfunc(vm, "lache", f_lache); be_regfunc(vm, "temps", f_temps); be_regfunc(vm, "hasard", f_hasard);
  be_regfunc(vm, "envoie", f_envoie); be_regfunc(vm, "recois", f_recois); be_regfunc(vm, "moi", f_moi);
  const char *K[3] = { "G", "D", "P3" }; for (int k = 0; k < 3; k++) { be_pushint(vm, k); be_setglobal(vm, K[k]); be_pop(vm, 1); }
  debutAppel = clock();
  int ok = !(be_loadbuffer(vm, "jeu", src, n) || be_pcall(vm, 0));
  if (!ok) { errN = 0; be_dumpexcept(vm); }
  else { be_pop(vm, 1); ok = appelle(vm, "debut", 0, 0); }
  int dernier = 0; for (int i = 1; i < argc; i++) if (atoi(argv[i]) > dernier) dernier = atoi(argv[i]);
  for (image = 0; ok && image <= dernier; image++) {
    phase(image); camX = camY = 0;
    rec = 0; for (int i = 1; i < argc; i++) if (atoi(argv[i]) == image) rec = 1;
    if (rec) printf("F %d\n", image);
    ok = appelle(vm, "maj", 1, 1 / 60.0f) && appelle(vm, "dessine", 0, 0);
    if (rec) printf("B %d\n", fond);          /* fond (apres les appels : le jeu peut le changer en dessinant) */
  }
  if (!ok) printf("E %s\n", erreur);
  return 0;
}
