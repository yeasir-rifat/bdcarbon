# Makes the pages that visitors and search engines get. Run from the site folder after every change:
#     perl build/build.pl
# Reads index.html (all content). Writes pages/<address>.html, js/views.js, sitemap.xml and llms.txt.
# Each page file holds only its own text; js/views.js adds the other pages, so links still open instantly.
use strict; use warnings; use utf8; use JSON::PP; use Digest::MD5 'md5_hex'; use Encode; use POSIX 'strftime';
my $SITE='https://bdcarbon.net'; my $ORG={'@id'=>"$SITE/#organization"};
sub rd { open my $f,'<:raw',$_[0] or return; local $/; my $x=decode('UTF-8',scalar <$f>); $x=~s{\r\n}{\n}g; $x }
sub wr { open my $f,'>:raw',$_[0] or die "$_[0]: $!"; print $f encode('UTF-8',$_[1]) }
sub text { my $s=shift; $s=~s/<[^>]+>/ /g; $s=~s/&(amp|quot|lt|gt|nbsp|#39);/{amp=>'&',quot=>'"',lt=>'<',gt=>'>',nbsp=>' ','#39'=>"'"}->{$1}/ge; $s=~s/\s+/ /g; $s=~s/^ | $//g; $s=~s/ ([.,;:?!)])/$1/g; $s }
sub esc { my $s=shift; $s=~s/&/&amp;/g; $s=~s/"/&quot;/g; $s=~s/</&lt;/g; $s }

my $src=rd('index.html') or die "Run this from the site folder\n";
my ($head,$main,$foot)=$src=~/^(.*?<main id="main">\n)(.*?)(\n\s*<\/main>.*)$/s or die "main not found\n";
$head=~s/<!-- EDIT THIS FILE.*?-->\n//s;
my (@ids,%v); for (split /(?=^\s*<div class="view[ "])/m,$main) { my ($id)=/id="v-([a-z0-9-]+)"/ or die "view without id\n"; push @ids,$id; $v{$id}=$_=~s/\s+$//r }
my ($rule)=rd('.htaccess')=~/RewriteRule \^\(([a-z0-9|-]+)\)\$ pages/; my %ht=map{$_=>1}split /\|/,$rule;
for (@ids) { die "$_ is missing in .htaccess\n" unless $_ eq 'home'||$ht{$_} }

# the other pages, added by script (every page hidden; main.js shows the right one)
my $js=JSON::PP->new->canonical;
my @all=map{ my $h=$v{$_}; $h=~s/^\s+//; $h=~s/^(<div [^>]*?)(?: hidden)?>/$1 hidden>/; ["v-$_",$h] } @ids;
my $views="/* Made by build/build.pl from index.html: do not edit. */\n(function(V){var m=document.getElementById('main'),p=null;V.forEach(function(v){var e=document.getElementById(v[0]);if(!e){var t=document.createElement('div');t.innerHTML=v[1];e=t.firstChild;m.insertBefore(e,p?p.nextSibling:m.firstChild)}p=e})})(".$js->encode(\@all).");\n";
wr('js/views.js',$views); my $ver=substr md5_hex(encode('UTF-8',$views)),0,8;

my $today=strftime('%Y-%m-%d',localtime); my $old=rd('sitemap.xml')//''; my (@map,@llm);
mkdir 'pages'; my %keep=map{("pages/$_.html"=>1)}@ids; for (glob 'pages/*.html') { unlink $_ unless $keep{$_} }
for my $id (@ids) {
  my $h=$v{$id}; my ($tag)=$h=~/^\s*(<div [^>]*>)/;
  my ($t)=$tag=~/data-seo-title="([^"]*)"/ or die "$id: no data-seo-title\n"; my ($d)=$tag=~/data-seo-desc="([^"]*)"/ or die "$id: no data-seo-desc\n";
  my $url=$id eq 'home'?"$SITE/":"$SITE/$id"; my $no=$tag=~/ data-noindex/; my ($h1)=$h=~/<h1[^>]*>(.*?)<\/h1>/s; my $name=text($h1);
  $h=~s/^(\s*<div [^>]*?) hidden>/$1>/;
  my $o=$head;
  $o=~s/<title>.*?<\/title>/<title>$t<\/title>/s;
  $o=~s/(<meta name="description"\s+content=)"[^"]*"/$1"$d"/; $o=~s/(<link rel="canonical" href=)"[^"]*"/$1"$url"/;
  $o=~s/(<meta property="og:url" content=)"[^"]*"/$1"$url"/;
  $o=~s/(<meta (?:property="og|name="twitter):title" content=)"[^"]*"/$1"$t"/g; $o=~s/(<meta (?:property="og|name="twitter):description"\s+content=)"[^"]*"/$1"$d"/g;
  $o=~s/(<meta name="robots" content=)"[^"]*"/$1"noindex, follow"/ if $no;
  $o=~s/<body class="home">/<body class="inner">/ if $id ne 'home';
  # facts about this page for search engines
  my %page=('@type'=>'WebPage','@id'=>"$url#webpage",url=>$url,name=>text($t),description=>text($d),isPartOf=>{'@id'=>"$SITE/#website"},about=>$ORG,inLanguage=>'en'); my @g=(\%page);
  if ($id ne 'home') {
    my @c=({'@type'=>'ListItem',position=>1,name=>'Home',item=>"$SITE/"}); push @c,{'@type'=>'ListItem',position=>2,name=>'Team',item=>"$SITE/team"} if $id=~/^team-/;
    push @c,{'@type'=>'ListItem',position=>@c+1,name=>$name,item=>$url}; push @g,{'@type'=>'BreadcrumbList','@id'=>"$url#breadcrumb",itemListElement=>\@c}; $page{breadcrumb}={'@id'=>"$url#breadcrumb"} }
  $page{'@type'}='ContactPage' if $id eq 'contact'; $page{'@type'}='CollectionPage' if $id=~/^(news|resources|carbon-quest-classes)$/;
  if ($h=~/svc-hero/) { push @g,{'@type'=>'Service','@id'=>"$url#service",name=>$name,description=>text($d),url=>$url,provider=>$ORG,areaServed=>{'@type'=>'Country',name=>'Bangladesh'}}; $page{mainEntity}={'@id'=>"$url#service"} }
  if ($id=~/^team-/) { my ($role)=$h=~/tx-role">(.*?)</s; my ($li)=$h=~/href="(https:\/\/www\.linkedin\.com\/in\/[^"]+)"/; my ($img)=$h=~/(images\/team\/\Q$id\E\.webp)/;
    push @g,{'@type'=>'Person','@id'=>"$url#person",name=>$name,url=>$url,worksFor=>$ORG,$role?(jobTitle=>text($role)):(),$li?(sameAs=>[$li]):(),$img?(image=>"$SITE/$img"):()}; $page{'@type'}='ProfilePage'; $page{mainEntity}={'@id'=>"$url#person"}; delete $page{about} }
  push @g,{'@type'=>'Event',name=>'Bangladesh Carbon Fest Season 1 (Agride Carbathon 2025)',startDate=>'2025-05-24',endDate=>'2025-05-24',url=>$url,description=>text($d),image=>"$SITE/images/brand/og-image.jpg",eventAttendanceMode=>'https://schema.org/OfflineEventAttendanceMode',location=>{'@type'=>'Place',name=>'CCDB Climate Centre',address=>{'@type'=>'PostalAddress',addressLocality=>'Gazipur',addressCountry=>'BD'}},organizer=>{'@type'=>'Organization',name=>'GAU Science Club'}} if $id eq 'carbon-fest-season-1';
  my @q; while ($h=~/<details class="cp-faq">\s*<summary>(.*?)<\/summary>\s*<p>(.*?)<\/p>/gs) { push @q,{'@type'=>'Question',name=>text($1),acceptedAnswer=>{'@type'=>'Answer',text=>text($2)}} }
  push @g,{'@type'=>'FAQPage','@id'=>"$url#faq",mainEntity=>\@q} if @q;
  my $ld=JSON::PP->new->canonical->encode({'@context'=>'https://schema.org','@graph'=>\@g}); $ld=~s/</\\u003c/g;
  my $add="    <script type=\"application/ld+json\">$ld</script>\n";
  # the big photo at the top of the page starts loading at once
  if ($h=~/class="page-hero[^>]*?url\((images\/[^)]+)\)/) { $add.="    <link rel=\"preload\" as=\"image\" href=\"$1\" fetchpriority=\"high\">\n" }
  $o=~s/(?=  <\/head>)/$add/;
  my $f=$foot; $f=~s/(?=    <script src="js\/main\.js)/    <script src="js\/views.js?v=$ver"><\/script>\n/ or die "main.js tag not found\n";
  # the date in the sitemap only changes when the page's own content changes
  my $was=rd("pages/$id.html")//''; my ($pm)=$was=~/<main id="main">\n(.*?)\n\s*<\/main>/s; my ($pd)=$old=~/<loc>\Q$url\E<\/loc>\s*<lastmod>([\d-]+)/;
  my $date=defined $pm&&$pm eq $h&&$pd?$pd:$today;
  wr("pages/$id.html",$o.$h.$f);
  push @map,"  <url>\n    <loc>$url</loc>\n    <lastmod>$date</lastmod>\n  </url>\n" unless $no; push @llm,[$id,$url,text($t)=~s/ \| (BCN|Bangladesh Carbon Network)$//r,text($d),$h=~/svc-hero/] unless $no;
}
wr('sitemap.xml',"<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n".join('',@map)."</urlset>\n");
my $l="# Bangladesh Carbon Network (BCN)\n\n> ".$llm[0][3]."\n\nOffice: BCN, Holding-7, Level-7, Road-2, Baridhara J-Block, Dhaka 1212, Bangladesh. Email: hello\@bdcarbon.net. Phone: +880 1703-601027.\n";
for my $s (['Services',sub{$_[0][4]}],['Carbon Fest and learning',sub{$_[0][0]=~/^(carbon-(fest|quest)|resources)/}],['About',sub{$_[0][0]=~/^(team|news|contact)/}]) { $l.="\n## $s->[0]\n\n".join('',map{"- [$_->[2]]($_->[1]): $_->[3]\n"}grep{$s->[1]->($_)}@llm) }
wr('llms.txt',$l); print scalar(@ids)." pages, views.js?v=$ver, ".scalar(@map)." addresses in sitemap.xml\n";
