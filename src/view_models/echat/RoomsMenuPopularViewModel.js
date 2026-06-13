import exposeBinding from '../../mvvm/exposeBinding';
import RoomsMenuCategoryWithEntriesViewModel from './RoomsMenuCategoryWithEntriesViewModel';
import UserRoomsOperation from '../../enums/UserRoomsOperation';
export default class RoomsMenuPopularViewModel extends RoomsMenuCategoryWithEntriesViewModel{
	constructor(params){
		super({...params, title:'Popular', operation:UserRoomsOperation.Popular});
	}
}