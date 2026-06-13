import isNullOrUndefined from '../core/isNullOrUndefined';
export default class StringHelper{
	static splitOnLast(str, splitOn){
		if(isNullOrUndefined(str))return null;
		const index = str.lastIndexOf(splitOn);
		if(isNullOrUndefined(index)||index<0)
			return [str];
		return [str.substr(0, index), str.substr(index+1, str.length-(1+index))]
	}
}