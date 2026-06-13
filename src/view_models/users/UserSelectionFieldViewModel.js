import SelectionFieldBaseViewModel from '../SelectionFieldBaseViewModel';
import UsernameSearchViewModel from '../echat/UsernameSearchViewModel';
export default class UserSelectionFieldViewModel extends SelectionFieldBaseViewModel{
	constructor({api, callbackSelectedChanged}){
		super({api, callbackSelectedChanged, SearchViewModelClass:UsernameSearchViewModel});
	}
}