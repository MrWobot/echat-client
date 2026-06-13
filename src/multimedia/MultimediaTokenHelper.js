import isNullOrUndefined from '../core/isNullOrUndefined';
import Urls from '../urls/Urls';
import MultimediaToken from './MultimediaToken';
import MultimediaSubType from '../enums/MultimediaSubType';
const MAX_N_ENTRIES_CACHED= 200;
const mapStringToObject = new Map();
window.mapStringToObject = mapStringToObject;
const objs = [];
export default class MultimediaTokenHelper{
	static getUrl(raw, multimediaSubType){
		if(isNullOrUndefined(multimediaSubType))
			multimediaSubType=MultimediaSubType.None;
		let obj = mapStringToObject.get(raw);
		if(!isNullOrUndefined(obj))
			return obj.getUrl(multimediaSubType);
		obj = MultimediaToken.fromString(raw);
		const r = ()=>obj.getUrl(multimediaSubType);
		mapStringToObject.set(raw, obj);
		objs.push(obj);
		if(objs.length<MAX_N_ENTRIES_CACHED)
			return r();
		const beingRemovedObj = objs.splice(0, 1)[0];
		if(!beingRemovedObj){
			console.error('Something went wrong');
			return r();
		}
		mapStringToObject.delete(beingRemovedObj.raw);
		return r();
	}
}