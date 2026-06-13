import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import eventEnable from '../../core/eventEnable';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import Handles from '../../core/Handles';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import SearchUserSummaryViewModel from '../users/SearchUserSummaryViewModel';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager'; 
import FrequencyLimitedCallback from '../../core/FrequencyLimitedCallback'; 
import SearchBaseViewModel from './SearchBaseViewModel'; 
import HashTagViewModel from './HashTagViewModel';
let params, instance = null;
export default class HashTagSearchInlineViewModel extends SearchBaseViewModel{
	static initialize(params){
		if(instance!==null)
			throw new Error('Already Initialized');
		instance = new HashTagSearchInlineViewModel(params);
		HashTagSearchInlineViewModel.bindingsHandler.changed('instance', instance);
		return instance;
	}
	static get instance(){
		if(instance==null)
			throw new Error('Not initialized');
		return instance;
	}
	static dispose(){
		if(isNullOrUndefined(instance))return;
		instance.dispose();
		instance = null;
	}
	constructor(params){
		super(params);
		this._doRequest = this._doRequest.bind(this);
		this.clickedCurrent = this.clickedCurrent.bind(this);
		this.show = this.show.bind(this);
		this.hide = this.hide.bind(this);
		this._enterWithNoSelectedEntry = this._enterWithNoSelectedEntry.bind(this);
	}
	show(params){
		const {api} = params;
		this._api = api;
		super.show(params);
	}
	clickedCurrent(){
		const {searchString}=this;
		if(!isNullOrUndefined(searchString)&&searchString.length>1){
			this._clickedEntry({model:new HashTagViewModel({tag:searchString})});
		}
	}
	hide(){
		super.hide();
		super.clear();
	}
	_doRequest(){
		let cancelled = false;
		if(this._cancelCurrentRequest)
		{
			this._cancelCurrentRequest();
		}
		this._cancelCurrentRequest=()=>cancelled=true;
		this._api.searchToPredictTag({str:this._searchString, scopeType:undefined}).then(({matches})=>{
			if(cancelled)return;
			this._entries?.forEach(e=>e.dispose());
			if(isNullOrUndefined(matches)||matches.length<1){
				this._setEntries(null);
				return;
			}
			const entries = matches.map(m=>new HashTagViewModel({tag:m, callbackClicked:this._clickedEntry}));
			this._setEntries(entries);
		}).catch(console.error);
	}
	_enterWithNoSelectedEntry(){
		this.clickedCurrent();
	}
}
exposeBinding(HashTagSearchInlineViewModel, 'instance', ()=>instance);