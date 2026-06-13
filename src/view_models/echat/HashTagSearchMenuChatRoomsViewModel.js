import HashTagSearchScopeTypeBaseMenuViewModel from './HashTagSearchScopeTypeBaseMenuViewModel';
import RoomSummarysManager from '../../rooms/RoomSummarysManager';
import HashTagSearchChatRoomEntryViewModel from './HashTagSearchChatRoomEntryViewModel';
export default class HashTagSearchMenuChatRoomsViewModel extends HashTagSearchScopeTypeBaseMenuViewModel{
	constructor(params){
		super(params);
		const {showRoom} = params;
		this._showRoom = showRoom;
		this._handleEntries = this._handleEntries.bind(this);
		this.dispose = this.dispose.bind(this);
	}
	_handleEntries({exactMatches, partialMatches}){
		const roomSummaryManager = RoomSummarysManager.instance;
			//roomSummary.exactMatchTags = exactMatchTags;
			//roomSummary.partialMatchTags = partialMatchTags;
			//roomSummary.addEventListener('clicked', this._clickedMessage);
		const parseEntry = e=>{
			const {scopeId, scopeId2}=e;
			const roomSummary = roomSummaryManager.getRoomSummaryViewModel(scopeId);
			return new HashTagSearchChatRoomEntryViewModel({roomSummary, showRoom:this._showRoom});
		};
		let entries = exactMatches?exactMatches.map(parseEntry):[];
		if(partialMatches){
			entries = entries.concat(partialMatches.map(parseEntry));
		}
		this._setEntries(entries);
	}
	dispose(){
		super.dispose();
	}
}