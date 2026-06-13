import SelectionFieldBaseViewModel from '../SelectionFieldBaseViewModel';
import RoomSearchViewModel from '../echat/RoomSearchViewModel';
export default class RoomSelectionFieldViewModel extends SelectionFieldBaseViewModel{
	constructor({api, callbackSelectedChanged}){
		super({api, callbackSelectedChanged, SearchViewModelClass:RoomSearchViewModel});
	}
}