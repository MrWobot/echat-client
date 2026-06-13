import './index.css';
import EChatView from './views/echat/EChat';
import EChatViewModel from './view_models/echat/EChatViewModel';
import ConsoleOverloads from './core/ConsoleOverloads';
import EChatNativeAPI from './api/EChatNativeAPI';
import UrlParameters from './urls/UrlParameters';
import DebugMenu from './components/DebugMenu';
import LogServerAPI from './api/LogServerAPI';
import Storage from './core/Storage';
import BreadcrumbType from './enums/BreadcrumbType';
import EChatUserAPI from './api/EChatUserAPI';
import Icons from './icons/Icons';
import EChatStyles from './echat/EChatStyles';
import UserProfileSummarysManager from './users/UserProfileSummarysManager';
import UserPopupMenuViewModel from './view_models/echat/UserPopupMenuViewModel';
import Themes from './themes/echat/Themes';
import ThemesMenu from './views/ThemesMenu';
import UploadPictureDialog from './views/multimedia/UploadPictureDialog';
import UserMultimediaItemViewModelsManager from './multimedia/UserMultimediaItemViewModelsManager';
import PictureOptionsViewModel from './view_models/multimedia/PictureOptionsViewModel';
import UploadPictureViewModel from './view_models/multimedia/UploadPictureViewModel';
import UserProfilePictureOptionsMenu from './views/users/UserProfilePictureOptionsMenu';
import LocationPickerMenuViewModel from './view_models/location/LocationPickerMenuViewModel';
import BingGeocoding from './bing/BingGeocoding';
import BingAutocomplete from './bing/BingAutocomplete';
import RunningMode from './RunningMode';
import BingKeys from './bing/BingKeys';
import IgnoresManager from './ignores/IgnoresManager';
import ConversationDemux from './conversations/ConversationDemux';
import UploadVideoDialog from './views/multimedia/UploadVideoDialog';
import UploadVideoViewModel from './view_models/multimedia/UploadVideoViewModel';
import RoomInvitesViewModel from './view_models/echat/RoomInvitesViewModel';
import ActiveConversationsCleanupManager from './echat/ActiveConversationsCleanupManager';
import NativeAPI from './api/NativeAPI';
import 'ol/ol.css';
import './EChat.css';
import './ui_core/PreventSelect.scss';
window['siteName']='E-Chat';
class EChat{
	constructor(){
		if(UrlParameters.debug){
			this._debugMenu = new DebugMenu();
		}
		Storage.initialize({nativeAPI:EChatNativeAPI});
		Storage.allowAll();
		EChatUserAPI.initialize();
		ActiveConversationsCleanupManager.initialize({api:EChatUserAPI.instance});
		ConversationDemux.initialize({api:EChatUserAPI.instance});
		IgnoresManager.initialize({api:EChatUserAPI.instance});
		UserProfileSummarysManager.initialize({api:EChatUserAPI.instance, 
			clickedUser:UserPopupMenuViewModel.show});
		UserMultimediaItemViewModelsManager.initialize({api:EChatUserAPI.instance});
		const bingKey = BingKeys.key;
		LocationPickerMenuViewModel.initialize({
			geocoding:new BingGeocoding({key:bingKey}),
			autocomplete:new BingAutocomplete({key:bingKey}),
			key:bingKey
		});
		if(UrlParameters.debug){
			this._debugMenu = new DebugMenu();
		}
		this._setupLog.bind(this)();
		this._themesMenu = new ThemesMenu({model:Themes});
		this._eChatViewModel = new EChatViewModel();
		UploadPictureDialog.initialize({model:UploadPictureViewModel.initialize({api:EChatUserAPI.instance})});
		UploadVideoDialog.initialize({model:UploadVideoViewModel.initialize({api:EChatUserAPI.instance})});
		
		this._userProfilePictureOptionsMenu = new UserProfilePictureOptionsMenu({
		model:PictureOptionsViewModel.initialize(/*{api:EChatUserAPI.instance}*/)});
		document.body.appendChild(this._userProfilePictureOptionsMenu.element);
		this._eChatView = new EChatView({model:this._eChatViewModel});
		document.body.appendChild(this._themesMenu.element);
		document.body.classList.add('prevent-select');
		if(NativeAPI.isNative)
			document.body.classList.add('is-native');
	}
	_setupLog(){
		setTimeout(()=>{
			LogServerAPI.initialize().then(()=>{
				LogServerAPI.logBreadcrumb({breadcrumbType:BreadcrumbType.UserAgent, value:navigator.userAgent});
				LogServerAPI.logBreadcrumb({breadcrumbType:BreadcrumbType.Url, value:window.location.href});
			}).catch(console.log);
		}, 0);
	}
};
window._root = new EChat();