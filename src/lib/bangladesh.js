/**
 * District → upazila reference data, taken verbatim from the register design
 * export (bloodbridge_register/code.html `upazilaMap`). Static geographic
 * reference data — there is no backend endpoint for it.
 */
export const DISTRICTS = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna"];

export const UPAZILA_MAP = {
  Dhaka: ["Dhanmondi", "Mirpur", "Uttara", "Gulshan", "Motijheel"],
  Chattogram: ["Panchlaish", "Kotwali", "Halishahar", "Pahartali"],
  Sylhet: ["Zindabazar", "Amberkhana", "Shahjalal Upashahar"],
  Rajshahi: ["Boalia", "Motihar", "Rajpara"],
  Khulna: ["Sonadanga", "Khalishpur", "Daulatpur"],
};

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

/** Upazilas for a district (empty array when unknown). */
export function upazilasFor(district) {
  return UPAZILA_MAP[district] || [];
}
