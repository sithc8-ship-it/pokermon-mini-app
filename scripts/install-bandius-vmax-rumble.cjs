#!/usr/bin/env node
'use strict';
// Run from your local Pokermon bot directory with the bot stopped.
// No database, ownership, move, card-art or other sprite changes.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { inflateSync } = require('node:zlib');
const { execFileSync } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const asset = Buffer.from('eJztm3dUFFm6wMscMA/iiKgIqIDkKDlIzjSZbpKEJjU559xkJDQ5iAQBAUFBQZGkCGIaA5gDJtQRFDAg3K/qHWaf57mzs7tv972Bee/M7586p74bvl/1PXVv1a3GsD/5kz9ZaLYt49uuxmNykKrjf8THPOaqg6b/ExVu01t710gWcqwU273Q+f1erMX2MBnyHnROccy/fox+bjrfvxH5GaUMmUvTDsntMjDewyQhyLlSjGmh8/w92IjxMTnLhWS2p/ZN9zIeEmFGxT8r7yAHs2B7WRc6t/lAa6c15Wxq//SLto/AcG0npDYbJWMYtmih85ov1LdRKIVOJz/25z/FWxNv4J7qKTcUWC2sWbC9f+jxboeVbIza2xQawd2go46lrPp322HFhFbIbjIzdZSKv1Hs0YOfO3QPT7Vt/KK9yz15NbZ52T+rz4/FLgnZ0SSeyN8e7sVUu/ffzeNfRQ5LYCpWPH96MO3x51KT3gr3jZV8/6i856b6rVEcpyy8mI5x/lZcYoN+aKxxLX6l4gWcpN/C3aTyX/MtUxP4R206rahkzdc6n9Cf+OTNcYOb91ywGo7/qde/QvCaRr1r1BeT7yo/Emc8bt+N4j9pKozFLv2rHLGGtQVyg/ZdQY+uVRleHXJbUvuf89iSJXtWynBq77WycJAPLEghV7wcLH8MQ81voCKwD/zlqmfDJSqOZHNd41+FJfzV/WAHFr04hvu0aiv19sXRygl44PFuNpXlnPd8umO/jL3QFYXb+o+88PpMTBfOEtdDR95nKXSHmGBHVs/F03ZdFG21uX/8fvD76Vu00al0jm7rufOiazR5PdTDGYeD6h+fy7o8c638CTF09C0MlI2g8qBeRDdug0DBarzL8RneH/76SZXSLS9P7MyaubpWWB1Tnny/37Wg528+ls4Qr2yniSPbLreTsNxN8+0/B21prchJ3ocj7+IQgfIR/iTp3XSN7o3sIuHrThcCRh8NO38lbip/+JqzszN1K2a+SnU7Rb0o4OjwyOAr4v3gV/zpyQk4d2gIjkUPoiS74xBvcJrw2V/1s9eWwjO9NhMfe/Jnib6Mielmi4clMSv6hZst7xaOpI9Pz5Qg/DkF4ad3PH4VsLpRfiHcv5HC3B10Ue496iv/DDVtH6C3ZWz2fP74dEfhLH6BOjVbuf9qkRqbDV36BwNKqWf9vbHLn4j3/V/hadMEdGXdg1hKPvho50GszmncTaTgjswmcxMtLHZNheId77bw8bGagq9ES/7E7ImU0dGGs+OzjSc/wD1XBH0cY7MZm3uCMYxpQedLa+zI5rJdt7uqw6cIq3vvIe/lJMR1TkBd5uRsg9mDAhKrj1yQSdIjH7XYJw9q3sBlxhN43jQJtyrfQmXoOcjzqQGaLAMnc8ed2btCdt+3drmx4sWlMrcpjRFvRhOaJnDG4w+4/4tJCKgZR12Sn4kKtp9aydjhBRn3vyZ0Rad6nc3rMaur47jd24/geWccj44ZeWyHdXNQFQMdysOaoCLgBH6rcBT6ne7CYPxj6MwehjiHXKiP7SK0djld51om/Ztr/Cjju4nhfe8I37cfQe7BOJTnf8QbeZ89DVndKjnvon+HQ2zXpM8Fv3mVWDuBU8/9jFM6XxJRne+mLQyvRoZqZ5R15gwQ1RGn0IXg+/BM7wO0219HtfFnUUPSGaiN6Cbk2EgVGLb4b+Z7HdYerrCM533OA28Jm/63uF3zGJws/0Q0Gzw+bY61/CHWSGFYH0uHy8tzTflfiOLMSbzI+WEbhXIrI7h89GVS2bNPKZRj73vzrkO+dwO0+l9B7cqXoc6vG2rp7XAqbQAOB7SDhXDwmPRmM/Xv2zVk62EPiH9yJqpzDIwSHnQmeD48WVT4AWVUfIGe9A8fK8TvUhbO+r84rvkwvDfnEyop/kq0Bry+S98ywDt3XpenT9rfZqAnz/04XMy+BZHmDDji3YZOOF6EHJdGOEo/hZoSL0K+dzOiKTMIU56wkm9rf+qPF7ZHhT45FVA1+knH/kbKtmX+O5xWVHG1+L68XFr6hThe+JW44PnmMh27vqDPSekbL+8bCHv3tDF3lmjLmpo5qnzP/fu4JOYsVObZ9PJizm081bECTkQPQo1rF9TF9KJT2X2oPr4X8n1OgJtyNkHiDcjAMGypHEbjYlButiTGv3hrqH3VSZnDan/4wZSTRuKOruVSw5Te5Kkv9f6z8KDg82yT0lOXhbPHsBMGD6OGM78QZ7MQ0eP99kok1v/j3Pl1S7fOHZYsxbatizLOammlDxAM2jEodWuFarMzcDikBRqTu6DAvwnoDpVAEvaf0tpilx8ll10bp1z8gCZY8shP7KYe2yIxzgz/4oGG5D7CSMQtjYZ1bxjwGLvwPAMnJs4Cccnr7Vka1rcg9wE/rGfjlbC3Az9XIOJ+zDRxUudZ+LeY4g9mUiEKKQ0hghn5xjtda4P102bjLUqh1a8Prqk+gVJqKySTqsFTMhWFkHNAmdd51s+warbE6jTB0G56L7PCTmduLHiYhRaXRDQTrmop44LMqupMGNvGVJW6spOul4nzvq/x4ZjJN4WsQ0IL4V+w/ZbEcMzE+M0wIIbCpt6X7rkr8y0mzUTaX2XU/q5R7wIRLshAETo5KFPhOJww74NumTuoQPcUdNgPQZ7uafAwS0ZSuj5gklgLsYb1hC1XTB2GYcu41+/nSfctfhFvW0lIbTNoNFNy8EryYVxtzOz8yPBtgFRKK9ylT882yD+yml9zByx80QWWFu2RuBHGl9mbGTP41fjxV9k/3lbEsIxva7Flrhz00iL1VsJwjz1QVQNQs0s/1BpcAK89GYih0gqnaT9Bsk0FyAsYg45tHKIa5IILT9akyDpdzV1rBFl1xC3TGX61sxSZ0FkrdbcHRWENn3O8jhMhpBIIJxdCa9gIPEueIToNXlQnrh7crYsdX/J7m3thLRuqFG4H3Uj9+cZA5eR0ee8U5A19hJRLH1B5/uvnRw0fpAUt6vrlnqy63s4jib8WUXg8gZdZDFE1fCDRuhhctMIhxqoQ/AzTkRKfBZJRcwMfs1IUq3EEnMTiPsux6VdZabsO5kWXo0SHCqDIBaN8v2Zw00wGY8kA8A6tgagrLyD94SfI6fgI5wonZ4cPjT3tsBwpSGMeEP99/U9urpC9lTMUOvb6cvYUxJ1+DxZDH4DW9w7KCkbfVhvdKwrF+tg0ttgIxwmUPkgVqsNdRSNA8EcppCVEBktFV3AnhYK5nDOEmReAs34iuBmnQZ7rUUjxKIDm/LNQEHEUzw2twhtTuoFu24g8tfLARi4CPA3iIdLlEMRmNyDrnjtg8HACnM9/gLb8KfwZfXKmy3zkZurmfvPf038OLaxuaeLyS/ynpEZK7oR8QR1B0/iF6LGXGVtvqkhgtb+MQTsef+9aw07CSyYZ/K0LwVrcFbwN4sB0vwNIbFcEWzV3yHWtAj+NKPDTTwYHFV9I9y2EiohuCDUpgGCjfPDTz4UAg2KgaTKQi2o6eGkfwuNty/GG1E5IDiqHqsAXcDvyK95vNHq1cNNP5ADs3BYMm7/psIBrSPJ60OR4mzMQgxETPxdxDIl9i6kxk22iVcuQv2Mp+Mc2oCTnCghXjweKhBPYy3lAgE4k+GtFgvo+M5Dn1gOSqDWQxanITj4ATC1jQIrLAMj7Q8FegQ4OSongrsKYkWIzrJLfZV7qppE00ZDSDVny3TDkM40f13zoNW/S3xGCDWy65P1usCcdERfTv+BNWo+Dv8VUt5ormfN5vbQwS8CD6E0Qk30WYiObIMwwFZxkPYGy3xnctKMg368FtIStQZpDE9cWsABXtRDkkteOpGXtEDsTL3Cvl4QDbDZgLRX49cAeI8u59aHhLq+kaMNSPEf3LAyFTU0c5rmrsBD+GIYtbjUYSbiWOYOfSUZEv+/Y9cwld7axrOJYK8Wipa6/1+amBq8ZoaPkAFTXLHD3KwFnzyJEUw1C1tKuEGPNgFT3cnBSpiNlDspTBU7zSUMhO9zMKwuZxzaAMIsK6P5AQ/obAhBJyYewtEqsxzBseZvxCL03aowYiP5CXPUcvxyFXWFeAPcl9ho+IWHquad6/Ec+dkR/glaP+7PBvCUMR+7gmiyDsqlA1ThkIGwFinuNQWSb6pQan/mMhk4AaApbID0RSyCJ2YKpkAeQuHzHeNfLafJvUvGR4zB8oyXniJvktyOrg1XgsDUbxFZrI1EeHdw4MP+15Q465WrwxJ3OVETcTp3G27Sehy6A+xzLfXTozWXB7USSVQlKsi+GnPDTkG19HB21bIMU3TxwOxAMphJuoMhlO7VnvWyQpYDzPU/HYsLINAKUeUggxaUJyrvMgbTd7/0+JgXZuUaFtx4I1eK3wzWNQ3DzqitgbV8JopxaIMiqCGq09NlAq7oXg5nTM90piLjqN343c/UNrvkW594owcy+jn8L3wZFGXMJ3zvF/m1Eqncp2LvFQ8zRy5BgWQrldi3IXNwZGYv6EmI/GpQr/mhgbSPgMWkiTgVjwyhkLk4FaylXZCnlBJaCgYQSi23qXNsca0W3Sm4n5ahw2z/RtM+ZJR37CbdNaAeSYTwoWsSAuV8lNFLfwu3kL1+b5Udo8+2OYWuZ3HXDj6W4lw05agXUpruXPi/27sBDTEpAYY8hHEysBgsaAwVKpSJL2XBcSdL3Fd/6AyryW/T9HUV9Z/2VIoGukwn+GlFgKmGHlHh00AFOMiH6g/YJ1pV7537LRSuwNUs414hxCWzVokqa0vsPpDeCXmkPkNLbQSurBardrhAXbcZqQ7Ar6+bfH1tiLOIaRNNM+kCnFhHZXjVQGdYFR4K7wU0jAUg2cUg/rAypiRzEpbRD3rLuVrGgcNK8c7QrJ446tKIq6nFwlPUEpb3aIMGuBCr8BqAr7AiqHA6fjDm87ihvJKt935kvc6t2alT/lGZuE8il1oJKZi3hpJo7WM06Mu/j/juWGoraFWZ7HCPSXCvwDFolRNvkgyyHHpCoaaAWVoYktX1xW83sRxE7q0xcBMOvR2tlEQ4KvmAsYgeavCQwFCaDtoApkKWpoCVkBvrCtuAllEW4bEu5uAHbsckIIxYV7hmW7XV909NWP40cH09C0t3XkBN9iYjYWX1oAd1/QYZNj1OJ3SzISzPpsYN85Bc9QQcQYpWCg9kdIJp0DCcZMaDP/ymUmJwa9xSO+6LDYwm6knYQfJAB8WQGBGpGgquSLzjJewFF2hn0xa3BjDcY19zsMqK+ztmwhfQ87krkh1e9BTN4RcIMHKqZwt0HJ6Cp/hN+Xe/N/djVfbwLfQ12r9q/ZOcyIUHy7uABtV1WhK1mMOg238YF7Q/dr3e49KrOogviVRgQopIEJEFrpMBnABqankDRCgBnFX84qEADsgwVjCVtQZvfEgw4nUFjNwVZ7w2eqiT3ob7oGfxcFsIvRU596VAYHem0nkDXEr7CWNxnok78ziEM81680NcAw5auoomlnXOTSyDcUzoJnoDsPi4WVV6nHUkHTblcP4dppEC8STZ42KWDV+ZpMHbPB8EdCiC6Uwk0lT1AWcAYKezVBCkuVbDg9YQIsXywEvADP54cKDPrRYOBPw8fV3nsEoz1cB/eeju3Z9/Yx1FPRNzwefOCvqFPeKHt557z/aRSmjOC2gkFv7zzm1kkJSU2qRlZ8Ln05phWoFTbMohObUVRRy8hG4cUOCBoDKLsCsD7ozjQAg5DYNYZOKjlBxRZJ6QrbI6s+PwgRqQYJYtVQ4RYwVfSRn/Pbx2ZYXUrM5kHbc8KPLv3yGeCaFAbTl5Y9b/gKBmY5WGROiCyVY9qtdvreKAC/dMR+yYiJ7AZEo9dgeC0E+BMSgBP/XhkLGEH3CzCwLtFDHT2kyHl8Hmglw8gF70Q5HzAB9kreYKugA2o8pqBDrctbrzD44k2s73tpkVcK7/1F7z0DO9R/tulFRI/dXpiJzYvrD2G7V67f588s2FgnCzjaaFJHVHhdAIy49og99Q9FB5UDZHkAujJG4aO7GEwlaEC2xouEGSVAi1+M2Sl5gE5ddfnrgFQdYLBTz8S4i0YEK6eA6GaWchONBCn8dA/2W4PymVfIrblW5/kxbUrAlee4glc3vJvf3vxv4XsDySFeKmiJ6UmTUSxfT3ExDRB2rGfgKwbgLLtKtCj+g8w0vEB6uMugYaQBfCxSgIvixg4qvigFNdy8DZJgtyGm0AvuYCoWsHgph4IToqBQFUIgxTjSmQl4g/B/AxwYY9t4Fgqs22hfb+Hd4v8rlC5Q5fT1SqJww7NKDSqAeiNN4GiHQCibIpQHlIH9amn4VzpNchxb0NqAtYgxq4E0rtVoSSsDl05MgKR5CPgaZoIjNa7EJt5Ftmr+IC1ohvSEbVEVIVQoBuVIRKfKyQIV+Lu+2KqWLB9axfa+xuW8u5uDPd6PMOkCmJNc5F/cSc42GaDHKc5yOzWAvJ+GrjKpSE/dQZEWdTAAV7KJ/Z1fAyStPXdC4V38eHaN6g+9iqykg8DG0NfyDv1AEL8K8BGkYZMZRzAUNQecqzqQVOAjA6KhOKZGlWjfGuUuBfa+xv6Cp5+8QndRLppNbjYpiJa6klQ5gkgNHjicbEdGtP6O6jTl4JGocPyAZD3BIOfYQlS5XPODTJLOHOh4AFxIqsLykLawEMvBXFu5AdPWjYkttwHV6sUpC9uBVTFEEQ3KkWKvIZgJuZDeIvk3GJfJLzlv5HavCAmSLGmHepCNhrR4JzehGuZxT4QZjZvld3p/ZafRfuEJotjUa1NL7zMnIQgwXxEd2wlTBQi2rw0Yk42RvQR3uqHwOlAPNgdCAEBVmlQFjSEkKIu8C86j3RkHBBFPw5lWTciTX4KoshHEpp7aHN7hH+Adc9f4NiiIqme0jBOCi7ByTmnQEjAau47pOUca8SE2FeLcciw6hrEa5R+zZQ7Af7SDJTg1Epo7/fOUthhkJasWk7cDHsHqSqNSHSr6lPxXQemRbYrvCdZR49511wGLTUaMk6uQTFWVShctwgsZeM/CmxW11lo5+/5AWPeKOST22/d94hQiyh/ybpcbN/38X1rFNhCddNailxOQorDUUhz68A1RF064yyz7qer1uAvCyaBLl9FKHFZdnBuEIpmZ9qnKClODrPKbwd1i3DQiyhCRqp+kOrfQ6jz0xrXYsx/iD3/79mu7BqgdvoGIeKYenY9hq3+dVx+m6FshmX1+2KHDsih9YDVgdiZhsguVOh0AiJEiiGZ3Eg462Te+WExxy/7JpxrJATUwo+MaoeV4NphxcggvR5Xd2e83LteTnpBBP8J25nEd7JZJ9zaoebF+K0418r9rHSNw3faLe4Q2eROXEvQ/SzdsvxxZ9ZNPNOtCpLsm5GmoGvc3LuFufKbMIxJ3CahUy//FGGY3QyqxWemOfnNfOZd7F+AfbOSzk5mBZO/E15kxxF96Ar1GVEqcmFGhtnCOUA/49yZ1OtERWA34aGdM8SylHv79xV26/rnGF18RCg2XELs6p7ZrNiavxlXfyTYl+5etHMF/9/df9TGAoV7Dg6Pnle5M6aw1Nokx7lmuNGtn8ilnCEoSjENcw+S35dnVXEN2ZXTim8nBRZtw3ZunBeJ3xXZpXnybQVHdbruG3PSoo8FnJ857/IACgx7CAu5sNpfz2nbt6tasPKbxG1bzr1+4XL+34W8MWGv9ea4AH1OF59q6nl45DsJaeJthCafU/yvy+5Yxb9i53L2pb/d0v9N1mGCvxxVlzlrtNld/fTacZYIYznyeM8GuX3/tPL/I/SwoH19lsOjIybviaCNBUkLnc98I4W5spxWvTzUdeDGa5PFEX+Ed1jzjMCyeN4jjTGch3MxbPEfZi0/n6iuosqorKD+5n9B/uRP/uRP5ov/AEUBAjI=', 'base64');
const names = ['bandius vmax origin form', 'bandius vmax (origin form)'];
const root = process.cwd();
const mapPath = path.join(root, 'rumbleSprites.mjs');
const spriteRoot = path.resolve(process.env.POKERMON_RUMBLE_SPRITES || path.join(root, 'talent-v4'));
const dry = process.argv.includes('--dry-run');
const token = randomBytes(6).toString('hex');
const assert = (ok, message) => { if (!ok) throw new Error(message); };
async function main() {
  assert(fs.existsSync(mapPath) && fs.existsSync(path.join(root, 'stadiumRumble.mjs')), 'Run in the installed Rumble bot directory, not a web-only checkout');
  assert(fs.statSync(spriteRoot).isDirectory(), 'Missing Rumble sprite directory');
  assert(inflateSync(asset, { maxOutputLength: 16384 }).length === 16384, 'Invalid bundled sprite');
  const source = fs.readFileSync(mapPath, 'utf8');
  assert(source.includes('export const talentSlots') && source.includes('export const canonicalTalentName'), 'Unsupported Rumble sprite mapping');
  const { talentSlots, canonicalTalentName } = await import(pathToFileURL(mapPath).href);
  assert(talentSlots instanceof Map && typeof canonicalTalentName === 'function', 'Unsupported mapping exports');
  const existing = names.map(n => talentSlots.get(canonicalTalentName(n))).filter(n => n !== undefined);
  assert(new Set(existing).size <= 1, 'Origin Form aliases conflict; refusing to overwrite');
  const occupied = new Set(talentSlots.values());
  const fileFor = n => path.join(spriteRoot, n + '.rgba');
  const identical = n => fs.existsSync(fileFor(n)) && fs.readFileSync(fileFor(n)).equals(asset);
  let slot = existing[0];
  if (slot !== undefined) {
    assert(Number.isSafeInteger(slot) && slot >= 0, 'Invalid existing Origin Form slot');
    assert(![...talentSlots].some(([k, v]) => v === slot && !names.includes(k)), 'Existing slot is shared by another card');
    assert(!fs.existsSync(fileFor(slot)) || identical(slot), 'Existing Origin Form sprite differs; refusing to overwrite');
  } else {
    slot = 90;
    while (occupied.has(slot) || (fs.existsSync(fileFor(slot)) && !identical(slot))) slot++;
  }
  const entries = [];
  for (const name of names) {
    const key = canonicalTalentName(name);
    if (talentSlots.get(key) !== slot && !entries.some(([k]) => k === key)) entries.push([key, slot]);
  }
  // Retain base form independently; add only a missing rename alias.
  const oldName = canonicalTalentName('bandi'), newName = canonicalTalentName('bandius v');
  if (!talentSlots.has(newName) && talentSlots.has(oldName) && fs.existsSync(fileFor(talentSlots.get(oldName)))) {
    entries.push([newName, talentSlots.get(oldName)]);
  }
  const addAsset = !fs.existsSync(fileFor(slot));
  if (!addAsset && !entries.length) return console.log('Bandius VMax Origin Form already installed in slot ' + slot);
  if (dry) return console.log('Dry run OK: Origin Form slot ' + slot + '; ' + entries.length + ' new mapping entries; no changes.');
  const staged = path.join(root, '.rumble-sprite-' + token + '.mjs');
  const backup = mapPath + '.bandius-vmax-' + token + '.bak';
  let created = false, patched = false;
  try {
    if (entries.length) {
      const patch = '\n// Bandius VMax Origin Form sprite registration\n' + entries.map(([name, n]) => 'talentSlots.set(' + JSON.stringify(name) + ', ' + n + ');').join('\n') + '\n';
      fs.writeFileSync(staged, source + patch, { flag: 'wx' });
      execFileSync(process.execPath, ['--check', staged], { windowsHide: true });
      const check = await import(pathToFileURL(staged).href);
      for (const name of names) assert(check.talentSlots.get(check.canonicalTalentName(name)) === slot, 'Mapping validation failed');
      for (const [name, n] of talentSlots) assert(check.talentSlots.get(name) === n, 'Existing mapping changed');
      fs.copyFileSync(mapPath, backup, fs.constants.COPYFILE_EXCL);
    }
    assert(fs.readFileSync(mapPath, 'utf8') === source, 'Mapping changed during installation; retry after stopping bot');
    if (addAsset) { fs.writeFileSync(fileFor(slot), asset, { flag: 'wx' }); created = true; }
    if (entries.length) { fs.renameSync(staged, mapPath); patched = true; }
    assert(identical(slot), 'Sprite verification failed');
    console.log('Installed Bandius VMax Origin Form in Rumble slot ' + slot + '. Restart the bot.');
  } catch (error) {
    if (patched) fs.copyFileSync(backup, mapPath);
    if (created) fs.unlinkSync(fileFor(slot));
    throw error;
  } finally {
    if (fs.existsSync(staged)) fs.unlinkSync(staged);
  }
}
main().catch(error => { console.error('INSTALL STOPPED: ' + error.message); process.exitCode = 1; });
