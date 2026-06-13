import RunningMode from '../RunningMode';
const Keys = {
	DEBUG:'AitQIkBkbz9LpdAlR-UJRIODK3jkn_O5mds7s6CbNSU3k8MW7B2Aa45kE3x8bMp8',//'AgmMr_TvmhZEB_NSvU92eLRawvLn15CpERbO36ffFMhly1IlKXrjVIRlqk7MeFgf',
	RELEASE:'Ak4w_m47sYrqFXjg12UgRnEs2VrUHS_s2jWUR3UcMYY1gE3CU4tnRlA2gtQBoJeb'
};
Keys.key = RunningMode.isDevelopment?Keys.DEBUG:Keys.RELEASE
export default Keys;