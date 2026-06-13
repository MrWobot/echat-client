import isNullOrUndefined from '../core/isNullOrUndefined';
import FixedEmoticons from './FixedEmoticons';
import StringMappingTree from '../core/StringMappingTree';
let instance;
export default class EmoticonsManager{
	static initialize(params){
		if(!isNullOrUndefined(instance)){
			throw new Error('Already initialized');
		}
		instance = new EmoticonsManager(params);
	}
	static get instance(){
		if(isNullOrUndefined(instance)){
			throw new Error('Not initialized');
		}
		return instance;
	}
	constructor({api}){
		this._api = api;
		this._stringMappingTree = new StringMappingTree();
		this._mapCategoryToEmoticons = new Map();
		this._mapCodeToEmoticon = new Map();
		this._getEmoticons = this._getEmoticons.bind(this);
		this._handleEmoticons = this._handleEmoticons.bind(this);
		this.forCategory= this.forCategory.bind(this);
		this.hasCode = this.hasCode.bind(this);
		this.getFromCode= this.getFromCode.bind(this);
		this.parseStringWithShortcuts= this.parseStringWithShortcuts.bind(this);
		this._loadFixedEmoticons.bind(this)();
	}
	forCategory(category){
		return this._mapCategoryToEmoticons.get(category);
	}
	hasCode(code){
		return this._mapCodeToEmoticon.has(code);
	}
	getFromCode(code){
		return this._mapCodeToEmoticon.get(code);
	}
	parseStringWithShortcuts(str){
		const res =[];
		var i=0;
		var runStartIndex=0;
		while(i<str.length){
			const finds = this._stringMappingTree.get(str, i);
			if((!finds)||finds.length<1){
				i++;
				continue;
			}
			const leadingStr = str.substr(runStartIndex, i-runStartIndex);
			if(leadingStr.length>0)
				res.push({str:leadingStr});
			const find = finds[finds.length-1];
			const [emoticon, nCharactersTaken] = find;
			res.push({emoticon, nCharactersTaken});
			if(nCharactersTaken<1)
				throw new Error('Something went wrong');
			i+=nCharactersTaken;
			runStartIndex=i;
		}
		if(runStartIndex<str.length)
			res.push({str:str.substr(runStartIndex, str.length)});
		return res;
	}
	_loadFixedEmoticons(){
		FixedEmoticons.forEach(({category, entries})=>{
			this._mapCategoryToEmoticons.set(category, entries);
			entries.filter(e=>e.code).forEach(e=>this._mapCodeToEmoticon.set(e.code, e));
			entries.filter(e=>e.shortcuts).forEach(e=>{
				const splits = e.shortcuts.split(' ');
				splits.filter(s=>s.length>0).forEach(s=>this._stringMappingTree.add(s, e));
			});
		});
	}
	_getEmoticons(){
		this._api.getEmoticons()
		.then(this._handleEmoticons)
		.catch(console.error);
	}
	_handleEmoticons(){
		
	}
}