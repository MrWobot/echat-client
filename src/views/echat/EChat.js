import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import isMobile from '../../core/isMobile';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import EChatShowing from '../../enums/EChatShowing';
import E from '../../ui_core/E';
import Header from './PageHeader';
import Outside from './Outside';
import './EChat.css';
import Users from '../users/Users';
import RoomsMenu  from './RoomsMenu';
import UserPopupMenuViewModel from '../../view_models/echat/UserPopupMenuViewModel';
import EmoticonsMenuViewModel from '../../view_models/emoticons/EmoticonsMenuViewModel';
import LocationPickerMenuViewModel from '../../view_models/location/LocationPickerMenuViewModel';
import RoomSearchViewModel from '../../view_models/echat/RoomSearchViewModel';
import UsernameSearchViewModel from '../../view_models/echat/UsernameSearchViewModel';
import HashTagSearchInlineViewModel from '../../view_models/echat/HashTagSearchInlineViewModel';
import LocationPickerMenuView from '../location/LocationPickerMenu';
import RoomsMenuViewModel from '../../view_models/echat/RoomsMenuViewModel';
import UserPopupMenu from './UserPopupMenu';
import EmoticonsMenuView from '../emoticons/EmoticonsMenu';
import RoomSearchView from './RoomSearch';
import UsernameSearchView from './UsernameSearch';
import HashTagSearchInlineView from './HashTagSearchInline';
import MentionsView from './Mentions';
import MentionsViewModel from '../../view_models/echat/MentionsViewModel';
import HashTagSearchMenuView from './HashTagSearchMenu';
import HashTagSearchMenuViewModel from '../../view_models/echat/HashTagSearchMenuViewModel';
import WidthCssUpdater from '../../ui_core/WidthCssUpdater';
import MessageMenuViewModel from '../../view_models/echat/MessageMenuViewModel';
import MessageSmallMenuView from './MessageSmallMenu';
import MessageBigMenuView from './MessageBigMenu';
import InjectableVideoPlayerViewModel from '../../view_models/multimedia/InjectableVideoPlayerViewModel';
import InjectableVideoPlayerView from '../multimedia/InjectableVideoPlayer';
import EventsEditorViewModel from '../../view_models/calendar/EventsEditorViewModel';
import EventEditorViewModel from '../../view_models/calendar/EventEditorViewModel';
import EventsEditor from '../calendar/EventsEditor';
import EventEditor from '../calendar/EventEditor';
import AlterAssociateEntryViewModel from '../../view_models/users/AlterAssociateEntryViewModel';
import AlterAssociateEntryMenuView from '../users/AlterAssociateEntryMenu';
import RoomInvitesViewModel from '../../view_models/echat/RoomInvitesViewModel';
import AddAdministratorViewModel from '../../view_models/echat/AddAdministratorViewModel';
import AddAdministratorMenu from './AddAdministratorMenu';
import RoomInvitesView from './RoomInvites';
import ReportMenuViewModel from '../../view_models/echat/ReportMenuViewModel';
import ReportMenuView from './ReportMenu';
import ExpandedImageViewModel from '../../view_models/echat/ExpandedImageViewModel';
import ExpandedImageViewer from './ExpandedImageViewer';
export default class EChat{
	constructor({model}){
		const disposes = (this._disposes=[]);
		this._showingChanged = this._showingChanged.bind(this);
		this._isSignedInChanged = this._isSignedInChanged.bind(this);
		this._element = document.getElementById('root');
		this._element.classList.add('e-chat');
		this._outside = new Outside({model});
		[this._outside]
			.forEach(c=>this._element.appendChild(c.element));
		PropertyBindingFactory.standard(this, model, 'isSignedIn', this._isSignedInChanged);
		PropertyBindingFactory.standard(this, model, 'showing', this._showingChanged);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, LocationPickerMenuViewModel, LocationPickerMenuView, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, UserPopupMenuViewModel, UserPopupMenu, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, EmoticonsMenuViewModel, EmoticonsMenuView, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, RoomSearchViewModel, RoomSearchView, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, UsernameSearchViewModel, UsernameSearchView, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, HashTagSearchInlineViewModel, HashTagSearchInlineView, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, MentionsViewModel, MentionsView, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, HashTagSearchMenuViewModel, HashTagSearchMenuView, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, ReportMenuViewModel, ReportMenuView, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, MessageMenuViewModel, MessageSmallMenuView, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, MessageMenuViewModel, MessageBigMenuView, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, RoomsMenuViewModel, RoomsMenu, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, InjectableVideoPlayerViewModel, InjectableVideoPlayerView, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, EventsEditorViewModel, EventsEditor, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, EventEditorViewModel, EventEditor, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, AlterAssociateEntryViewModel, AlterAssociateEntryMenuView, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, RoomInvitesViewModel, RoomInvitesView, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, AddAdministratorViewModel, AddAdministratorMenu, this._element);
		PropertyBindingFactory.lazyLoadViewForSingletonModel(this, ExpandedImageViewModel, ExpandedImageViewer, this._element);
		this._widthCssUpdater = new WidthCssUpdater({
			element:this._element,
			disposes, 
			minWidths:[500, 600], widthProfile:'device'
		});
		setTimeout(this._widthCssUpdater.update, 0);
	}
	_showingChanged(value){
		if(!isNullOrUndefined(this._currentShowingClassName)){
			this._element.classList.remove(this._currentShowingClassName);
			this._currentShowingClassName = null;
		}
		if(isNullOrUndefined(value))return;
		this._currentShowingClassName = EChatShowing.getClassName(value);
		this._element.classList.add(this._currentShowingClassName);
	}
	_isSignedInChanged(value){
		if(value){
			this._element.classList.add('signed-in');
			this._element.classList.remove('signed-out');
			return;
		}
		this._element.classList.add('signed-out');
		this._element.classList.remove('signed-in');
	}
}