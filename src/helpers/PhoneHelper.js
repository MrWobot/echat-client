import isNullOrUndefined from '../core/isNullOrUndefined';
export default class PhoneHelper{
	static valid(value){
		return isNullOrUndefined(value)||value==''||value.length<=50;
	}
}