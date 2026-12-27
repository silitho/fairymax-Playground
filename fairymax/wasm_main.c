/* Entry point for the browser build. build.sh renames main() in fairymax.c to
   fairymax_main() on the command line, so the engine source stays unchanged. */
int fairymax_main(int argc, char **argv);

int run_engine(void)
{
    static char name[] = "fairymax", hash_bits[] = "20"; /* 2^20 hash entries */
    char *argv[] = { name, hash_bits, 0 };
    return fairymax_main(2, argv);
}
