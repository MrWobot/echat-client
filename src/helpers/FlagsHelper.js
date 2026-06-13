import isNullOrUndefined from '../core/isNullOrUndefined';
export default class FlagsHelper{
	static toArray(value){
		if(isNullOrUndefined(value))return [];
		const arr = [];
		var i=1;
		while(value>0){
			const a = value&i;
			if(a>0)
			{
				value-=a;
				arr.push(a);
			}
			i*=2;
		}
		return arr;
	}
}