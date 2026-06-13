import isNullOrUndefined from '../core/isNullOrUndefined';
export default class FlagToArray{
	static to(flag){
		if(isNullOrUndefined(flag))return [];
		var i=1;
		const array=[];
		while(flag>0){
			if(flag&1>0){
				array.push(i);
				flag-=1;
			}
			flag/=2;
			i*=2;
		}
		return array;
	}
	static from(array){
		if(isNullOrUndefined(array))return 0;
		var i=0;
		array.forEach(a=>i+=a);
		return i;
	}
}