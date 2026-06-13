import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import GenericWindow from '../../window/GenericWindow';
import TabPanel from '../../tippler_ui/TabPanel';
import AccountButton from '../../components/AccountButton';
import AssociatesButton from '../../components/AssociatesButton';
import SettingsButton from '../../components/SettingsButton';
import LogOutButton from '../../components/LogOutButton';
import E from '../../ui_core/E';
import isNullOrUndefined  from '../../core/isNullOrUndefined';
import _createImageButton  from '../../ui_core/_createImageButton';
import _createButton  from '../../ui_core/_createButton';
import ClickedOffManager  from '../../ui_core/ClickedOffManager';
import AccountWindow from './AccountWindow';
import AssociatesEditorPanel from './AssociatesEditorPanel';
import UserProfileWindow from './UserProfileWindow';
import './Users.css';
export default class Users{
	constructor({usersViewModel}){
		this._usersViewModel = usersViewModel;
		this.dispose = this.dispose.bind(this);
		this._accountWindow = new AccountWindow({accountViewModel:usersViewModel.account});
		PropertyBindingFactory.carryOverChildViewModelAsChildView(this, usersViewModel, 
			'associatesEditor', (model)=>new AssociatesEditorPanel({model}));
		PropertyBindingFactory.carryOverChildViewModelAsChildView(this, usersViewModel, 
			'myUserProfile', (model)=>new UserProfileWindow({model}));
	}
	dispose(){
		
	}
}