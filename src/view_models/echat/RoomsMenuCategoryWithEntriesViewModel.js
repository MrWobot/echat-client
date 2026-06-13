import exposeBinding from '../../mvvm/exposeBinding';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import RoomsMenuCategoryViewModel from './RoomsMenuCategoryViewModel';
import UserRoomsOperation from '../../enums/UserRoomsOperation';
import RoomSummarysManager from '../../rooms/RoomSummarysManager';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import UserRoomsManager from '../../rooms/UserRoomsManager';
export default class RoomsMenuCategoryWithEntriesViewModel extends RoomsMenuCategoryViewModel{
	constructor(params){
		super(params);
		this.load = this.load.bind(this);
		this._parseResponseToRoomSummaryViewModels = this._parseResponseToRoomSummaryViewModels.bind(this);
		this._whenAllLoaded = this._whenAllLoaded.bind(this);
		this._setEntries = this._setEntries.bind(this);
		exposeBinding(this, 'entries', ()=>this.entries);
		if(this._operation === UserRoomsOperation.Pinned){
			PropertyBindingFactory.standard(this, UserRoomsManager.instance, 'pinneds', (pinneds)=>{
				this._parseResponseToRoomSummaryViewModels(pinneds?Array.from(pinneds):null)
				.then(this._whenAllLoaded)
				.then(this._setEntries);
			});
		}
	}
	get entries(){
		return this._entries;
	}
	_setEntries(value){
		if(this._entries===value)return;
		this._entries = value;
		this.bindingsHandler.changed('entries', value);
	}
	load(params){
		params = params||{};
		const {forceReload } = params;
		const operation = this._operation;
		this._setEntries(null);
		UserRoomsManager.instance.getEntries({operation, forceReload})
		.then(this._parseResponseToRoomSummaryViewModels)
		.then(this._whenAllLoaded)
		.then(this._setEntries);
	}
	_parseResponseToRoomSummaryViewModels(entries){
		this._entries?.forEach(e=>
			e.removeEventListener('clicked', this._hide));
		const roomSummarysManager = RoomSummarysManager.instance;
		if(this._operation!==UserRoomsOperation.Popular){
			return Promise.resolve(entries?.map(conversationId=>{
				const roomSummary = roomSummarysManager
				.getRoomSummaryViewModel(conversationId);
				roomSummary.addEventListener('clicked', this._hide);
				return roomSummary;
			}));
		}
		return Promise.resolve(entries?.map(({conversationId, nUsers})=>{
			const roomSummary = roomSummarysManager.getRoomSummaryViewModel(conversationId);
			roomSummary.nUsers = nUsers;
			roomSummary.addEventListener('clicked', this._hide);
			return roomSummary;
		}));
	}
	_whenAllLoaded(roomSummarys){
		if(isNullOrUndefined(roomSummarys)) return null;
		return Promise.allSettled(roomSummarys.map(r=>r.whenLoaded()))
		.then(()=>roomSummarys);
	}
}