import isNullOrUndefined from '../core/isNullOrUndefined';
import Title from '../enums/Title';
export default class NameHelper{
	static toFullName({title, titleString, firstName, middleNames, surname}){
		const strs =[];
		if(isNullOrUndefined(titleString))
		{
			if(!isNullOrUndefined(title))
				titleString = Title.getString(title);
		}
		if(titleString)
			strs.push(titleString);
		if(firstName)
			strs.push(firstName);
		if(middleNames)
			strs.push(middleNames.join(' '));
		if(surname)
			strs.push(surname);
		return strs.join(' ');
	}
	static toInitials({firstName, surname}){
		let str='';
		if(firstName&&firstName.length>0)
			str+=firstName[0].toUpperCase();
		if(surname&&surname.length>0)
			str+=surname[0].toUpperCase();
		if(str.length<=0)
			str+='?';
		return str;
	}
}