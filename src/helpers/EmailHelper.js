import isNullOrUndefined from '../core/isNullOrUndefined';
let regexRFC5322 = new RegExp("([!#-'*+/-9=?A-Z^-~-]+(\.[!#-'*+/-9=?A-Z^-~-]+)*|\"\(\[\]!#-[^-~ \t]|(\\[\t -~]))+\")@([!#-'*+/-9=?A-Z^-~-]+(\.[!#-'*+/-9=?A-Z^-~-]+)*|\[[\t -Z^-~]*])");
export default class EmailHelper{
	static valid(value){
		if(isNullOrUndefined(value)||value=='')return true;
		return regexRFC5322.test(value)&&value.length<=320;
	}
}