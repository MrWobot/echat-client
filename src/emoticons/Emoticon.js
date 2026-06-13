import isNullOrUndefined from '../core/isNullOrUndefined';
import MultimediaTokenHelper from '../multimedia/MultimediaTokenHelper';
import MultimediaSubType from '../enums/MultimediaSubType';
let instance;
export default class Emoticon{
	constructor({fixedPath, multimediaToken, code, keywords, description, category, shortcuts}){
		this._fixedPath = fixedPath;
		this._multimediaToken = multimediaToken;
		this._keywords = keywords;
		this._description = description;
		this._category = category;
		this._code = code;
		this._shortcuts = shortcuts;
	}
	get code(){
		return this._code;
	}
	get keywords(){
		return this._keywords;
	}
	get shortcuts(){
		return this._shortcuts;
	}
	get url(){
		if(!isNullOrUndefined(this._fixedPath))
			return this._fixedPath;
		if(!isNullOrUndefined(this._multimediaToken))
			return MultimediaTokenHelper.getUrl(this._multimediaToken, MultimediaSubType.Emoticon);
		throw new Error('No url');
	}
	get description(){
		return this._description;
	}
	get category(){
		return this._category;
	}
}