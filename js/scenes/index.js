/* scenes/index.js — the scene barrel.
 *
 * js/main.js imports this file exactly once. Importing a scene module is all it takes
 * to install it: each one calls kit.defineScene() (and kit.defineTransition()) at
 * module scope, and js/fx/kit.js flushes the whole queue against the live stage the
 * moment boot dispatches `stage:ready`.
 *
 * ORDER HERE IS COSMETIC — it matches data/scenes.json `order` for readability only.
 * The engine drives sequence from that file; nothing here can change it.
 *
 * Adding a scene is one line here + js/scenes/<slug>.js + css/scenes/<slug>.css
 * (imported by css/scenes.css). No other file in the template needs to change.
 */

import "./cover.js?v=12";
import "./names.js?v=12";
import "./mayra-mehendi.js?v=11";
import "./cocktail.js?v=11";
import "./haldi.js?v=12";
import "./wedding.js?v=14";
import "./last.js?v=13";
