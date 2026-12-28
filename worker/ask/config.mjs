// https://developers.openai.com/api/docs/models/gpt-6-luna/ （2026-12-28）
export const model = 'gpt-6-luna';
export const timeout = 20_000;
export const maxOutput = 384;

// https://developers.openai.com/api/docs/supported-countries/ （2026-12-28）
// 判定访客所在地，不能用 Worker 的部署区域代替。上游仍可能拒绝个别地区。
const countries = new Set(`
AL DZ AF AX AD AO AG AR AM AW AU AT AZ BS BH BD BB BE BZ BM BJ BT BO BA BW BR BN BG BF BI
CV KH CM CA KY CF TD CL CO KM CG CD CR CI HR CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FO
FJ FI FR GF PF TF GA GM GE DE GH GR GD GL GT GP GN GW GY HT VA HN HU IS IN ID IQ IE IL IT
JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MQ MR MU YT MX FM
MD MC MN ME MA MZ MM NA NR NP NL NC NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT QA
RE RO RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SR SE
CH SD SJ TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VN WF YE ZM ZW
`.trim().split(/\s+/));

export function supported(cf) {
  if (!countries.has(cf?.country)) return false;
  // 乌克兰有区域例外，无法判断所在州时不发起请求。
  return cf.country !== 'UA' || Boolean(cf.regionCode && !['14', '43', '44', '40'].includes(cf.regionCode));
}
