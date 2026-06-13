import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import eventEnable from '../../core/eventEnable';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import Handles from '../../core/Handles';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import FrequencyLimitedCallback from '../../core/FrequencyLimitedCallback'; 
import SearchBaseViewModel from './SearchBaseViewModel'; 
import RoomSummarysManager from '../../rooms/RoomSummarysManager';
let params, instance = null;
export default class RoomSearchViewModel extends SearchBaseViewModel{
	static initialize(params){
		if(instance!==null)
			throw new Error('Already Initialized');
		instance = new RoomSearchViewModel(params);
		RoomSearchViewModel.bindingsHandler.changed('instance', instance);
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
		this.show = this.show.bind(this);
	}
	show(params){
		const {api} = params;
		this._api = api;
		super.show(params);
	}
	_doRequest(){
		let cancelled = false;
		if(this._cancelCurrentRequest)
		{
			this._cancelCurrentRequest();
		}
		this._cancelCurrentRequest=()=>cancelled=true;
		this._api.searchRooms({str:this._searchString}).then(({conversationWithTagss})=>{
			if(cancelled)return;
			this._entries?.forEach(e=>e.dispose());
			const roomSummarysManager = RoomSummarysManager.instance;
			const newEntries = conversationWithTagss?.map(({
				conversationId, 
				exactMatchTags, 
				partialMatchTags
			})=>{
				const roomSummary = roomSummarysManager
				.getRoomSummaryViewModel(conversationId);
				roomSummary.exactMatchTags = exactMatchTags;
				roomSummary.partialMatchTags = partialMatchTags;
				roomSummary.addEventListener('clicked', this._clickedEntry);
				return roomSummary;
			});
			this._setEntries(newEntries);
		}).catch(console.error);
	}
}
exposeBinding(RoomSearchViewModel, 'instance', ()=>instance);